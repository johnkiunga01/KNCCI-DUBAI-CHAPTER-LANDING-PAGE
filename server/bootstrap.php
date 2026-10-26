<?php
declare(strict_types=1);
function config(): array {
 static $settings;
 if ($settings !== null) return $settings;
 $file=__DIR__.'/config.php';
 $settings=is_file($file)?require $file:[];
 foreach(['KNCCI_REQUEST_INBOX'=>'request_inbox','RESEND_API_KEY'=>'resend_api_key','KNCCI_SENDER'=>'sender','KNCCI_APP_URL'=>'app_url','KNCCI_DSN'=>'dsn','KNCCI_DB_USER'=>'db_user','KNCCI_DB_PASSWORD'=>'db_password','KNCCI_ENV'=>'environment','KNCCI_RATE_SECRET'=>'rate_secret'] as $env=>$key){$val=getenv($env);if($val!==false)$settings[$key]=$val;}
 return $settings+=['environment'=>'production','storage_dir'=>__DIR__.'/storage','rate_limit'=>8];
}
function db(): PDO {
 static $pdo;if($pdo)return $pdo;$c=config();
 $pdo=new PDO($c['dsn']??'', $c['db_user']??'', $c['db_password']??'', [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
 return $pdo;
}
function definitions(): array {return json_decode(file_get_contents(__DIR__.'/forms.json'),true,512,JSON_THROW_ON_ERROR);}
function definition(string $type): ?array {foreach(definitions() as $f)if($f['requestType']===$type)return $f;return null;}
function validate_answers(array $form,array $answers): array {
 $clean=[];$errors=[];
 $services=['Ambient storage','Cold and frozen storage','Last-mile delivery','Destination customs clearance','Freight consolidation','Buyer verification','Contract supervision','Payment protection support','Export documentation','Other'];
 foreach($form['fields'] as $f){$key=$f['key'];$val=$answers[$key]??'';
  if($f['control']==='checkbox-group'){
   if(!is_array($val)||count($val)>count($services)){ $errors[$key]='Select valid services.';$clean[$key]=[];continue;}
   $valid=true;foreach($val as $v)if(!is_string($v)||!in_array($v,$services,true))$valid=false;
   if(!$valid)$errors[$key]='Select valid services.';
   $val=array_values(array_unique(array_filter($val,'is_string')));
  }else{
   if(!is_string($val)&&!is_numeric($val)){$errors[$key]='Enter a valid value.';$val='';}
   $val=trim((string)$val);
   $max=$f['control']==='textarea'?4000:($f['control']==='email'?254:500);
   if(strlen($val)>$max)$errors[$key]='This answer is too long.';
   if(preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/',$val))$errors[$key]='Remove unsupported characters.';
  }
  if($f['required']&&($val===''||$val===[]))$errors[$key]=$f['control']==='checkbox-group'?'Select at least one service.':'Enter '.strtolower($f['label']).'.';
  elseif($val!==''&&$f['control']==='email'&&!filter_var($val,FILTER_VALIDATE_EMAIL))$errors[$key]='Enter a valid email address.';
  elseif($val!==''&&$f['control']==='tel'&&(!preg_match('/^[+()\d\s.\-]{6,40}$/',$val)||strlen(preg_replace('/\D/','',$val))<6))$errors[$key]='Enter a valid telephone number.';
  elseif($val!==''&&$f['control']==='number'&&(!is_numeric($val)||!is_finite((float)$val)||(float)$val<=0))$errors[$key]='Enter a quantity greater than zero.';
  elseif($val!==''&&$f['control']==='date'){$date=DateTimeImmutable::createFromFormat('!Y-m-d',$val);if(!$date||$date->format('Y-m-d')!==$val)$errors[$key]='Enter a valid shipment date.';}
  elseif($val!==''&&$f['control']==='select'&&!in_array($val,['Silver','Gold','Other / not sure'],true))$errors[$key]='Select a valid membership category.';
  $clean[$key]=$val;
 }
 if(in_array('Other',$clean['requiredServices']??[],true)){$other=$answers['otherService']??'';if(!is_string($other)||trim($other)===''||strlen($other)>4000)$errors['otherService']='Describe the other service (up to 4000 characters).';else $clean['otherService']=trim($other);}
 return [$clean,$errors];
}
function json_response(int $status,array $body): never {http_response_code($status);header('Content-Type: application/json; charset=utf-8');header('Cache-Control: no-store');header('X-Content-Type-Options: nosniff');echo json_encode($body,JSON_THROW_ON_ERROR);exit;}
function check_origin(): void {
 $origin=$_SERVER['HTTP_ORIGIN']??'';$expected=parse_url(config()['app_url']??'');
 if(!$expected||empty($expected['host']))throw new RuntimeException('App URL not configured');
 if($origin==='')json_response(403,['error'=>'Origin required']);
 $actual=parse_url($origin);
 if(!$actual||strtolower($actual['host']??'')!==strtolower($expected['host'])||($actual['scheme']??'')!==($expected['scheme']??'')||($actual['port']??null)!==($expected['port']??null))json_response(403,['error'=>'Origin rejected']);
}
function rate_limit(): void {
 $c=config();$secret=$c['rate_secret']??'';if(strlen($secret)<32)throw new RuntimeException('Rate secret not configured');
 $dir=$c['storage_dir'].'/limits';if(!is_dir($dir)&&!mkdir($dir,0700,true)&&!is_dir($dir))throw new RuntimeException('Rate storage unavailable');
 // Hash remote address; no untrusted forwarded headers or raw addresses are persisted.
 $file=$dir.'/'.hash_hmac('sha256',($_SERVER['REMOTE_ADDR']??'unknown').':'.gmdate('YmdH'),$secret).'.json';
 $handle=fopen($file,'c+');if(!$handle||!flock($handle,LOCK_EX))throw new RuntimeException('Rate limiter unavailable');
 $count=(int)stream_get_contents($handle);if($count>=(int)$c['rate_limit']){flock($handle,LOCK_UN);fclose($handle);json_response(429,['error'=>'Please wait before submitting another request']);}
 ftruncate($handle,0);rewind($handle);fwrite($handle,(string)($count+1));fflush($handle);flock($handle,LOCK_UN);fclose($handle);
}
function html_escape(string $value):string{return htmlspecialchars($value,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');}
function email_message(array $row,array $form):array {
 $answers=json_decode($row['answers'],true,512,JSON_THROW_ON_ERROR);$title=$form['title'];$reference=$row['reference'];$time=$row['created_at'].' UTC';
 $url=rtrim(config()['app_url']??'','/');$contact=[];$request=[];
 foreach($form['fields'] as $i=>$field){$value=$answers[$field['key']]??'';$value=is_array($value)?implode(', ',$value):$value;if($value==='')$value='Not provided';$item=[$field['label'],$value];if($i<4)$contact[]=$item;else $request[]=$item;}
 if(isset($answers['otherService']))$request[]=['Other service',$answers['otherService']];
 $groups=['Contact details'=>$contact,'Request details'=>$request];$html='<!doctype html><html lang="en"><head><meta charset="utf-8"><title>'.html_escape($title).'</title></head><body style="margin:0;background:#f2f6f3;font-family:Arial,sans-serif;color:#18241e"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td style="padding:24px 12px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:auto;background:white"><tr><td style="padding:28px"><img src="'.html_escape($url).'/assets/kncci-logo.png" width="110" alt="KNCCI"><p style="margin:12px 0 0;font-weight:bold">Dubai Pavilion</p></td></tr><tr><td style="padding:28px;background:#075538;color:white"><p style="font-size:12px;letter-spacing:2px">NEW PAVILION REQUEST</p><h1 style="font-family:Georgia,serif;font-size:30px;font-weight:normal;margin:0">'.html_escape($title).'</h1></td></tr><tr><td style="padding:24px 28px"><p><b>Reference:</b> '.html_escape($reference).'<br><b>Received:</b> '.html_escape($time).'</p>';
 $text="KNCCI Dubai Pavilion\n$title\nReference: $reference\nReceived: $time\n";
 foreach($groups as $heading=>$items){$html.='<h2 style="font-size:18px;color:#00643e;margin:28px 0 16px">'.html_escape($heading).'</h2><table width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed">';$text.="\n$heading\n";
 foreach($items as [$label,$value]){$html.='<tr><td style="padding:12px 0;border-bottom:1px solid #dee5df;vertical-align:top;width:38%;font-size:14px"><b>'.html_escape($label).'</b></td><td style="padding:12px 0 12px 12px;border-bottom:1px solid #dee5df;font-size:15px;word-break:break-word">'.nl2br(html_escape((string)$value)).'</td></tr>';$text.="$label: $value\n";}$html.='</table>';}
 $note=$form['requestType']==='gold'?'This is a verification request. Prime benefits remain pending membership verification.':'Review the enquiry and reply to the applicant using Reply-To.';
 $html.='<p style="font-size:14px;margin-top:28px">'.html_escape($note).'</p></td></tr><tr><td style="background:#132c21;color:white;padding:24px 28px;font-size:13px">KNCCI Dubai Pavilion · Dubai, UAE<br>+971 54 385 8000 · salat.ali@kenyachamber.or.ke</td></tr></table></td></tr></table></body></html>';
 $text.="\n$note\n\nKNCCI Dubai Pavilion · Dubai, UAE\n+971 54 385 8000 · salat.ali@kenyachamber.or.ke\n";
 return ['subject'=>"KNCCI Dubai Pavilion | $title | $reference",'html'=>$html,'text'=>$text,'reply_to'=>$answers['email']];
}
