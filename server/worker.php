<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli'){http_response_code(404);exit;}
require __DIR__.'/bootstrap.php';
$c=config();$dir=$c['storage_dir'];if(!is_dir($dir))mkdir($dir,0700,true);
$lock=fopen($dir.'/worker.lock','c');if(!$lock||!flock($lock,LOCK_EX|LOCK_NB))exit;
if(!filter_var($c['request_inbox']??'',FILTER_VALIDATE_EMAIL)||empty($c['sender'])||empty($c['resend_api_key'])){fwrite(STDERR,"Configure the dedicated inbox, sender and email credentials first.\n");exit(1);}
$pdo=db();$stmt=$pdo->prepare("SELECT * FROM enquiries WHERE status IN ('pending','retry') AND next_attempt_at<=? ORDER BY id LIMIT 20");$stmt->execute([gmdate('Y-m-d H:i:s')]);
foreach($stmt as $row){
 // Avoid replay beyond provider's 24-hour idempotency window after an ambiguous response.
 if((int)$row['attempts']>0&&strtotime($row['created_at'].' UTC')<time()-23*3600){$pdo->prepare("UPDATE enquiries SET status='needs_review',last_error='Delivery unconfirmed; review provider log' WHERE id=?")->execute([$row['id']]);continue;}
 $message=email_message($row,definition($row['request_type']));$payload=$message+['from'=>$c['sender'],'to'=>[$c['request_inbox']]];
 $attempt=(int)$row['attempts']+1;
 // Persist the attempt before sending so a process crash cannot erase an ambiguous send.
 $pdo->prepare('UPDATE enquiries SET attempts=? WHERE id=?')->execute([$attempt,$row['id']]);
 $curl=curl_init('https://api.resend.com/emails');curl_setopt_array($curl,[CURLOPT_POST=>true,CURLOPT_RETURNTRANSFER=>true,CURLOPT_CONNECTTIMEOUT=>10,CURLOPT_TIMEOUT=>30,CURLOPT_HTTPHEADER=>['Authorization: Bearer '.$c['resend_api_key'],'Content-Type: application/json','Idempotency-Key: kncci/'.$row['reference']],CURLOPT_POSTFIELDS=>json_encode($payload,JSON_THROW_ON_ERROR)]);
 $body=curl_exec($curl);$code=curl_getinfo($curl,CURLINFO_HTTP_CODE);curl_close($curl);$result=is_string($body)?json_decode($body,true):null;
 if($code>=200&&$code<300&&!empty($result['id'])){$pdo->prepare("UPDATE enquiries SET status='provider_accepted',provider_id=?,attempts=?,last_error=NULL WHERE id=?")->execute([$result['id'],$attempt,$row['id']]);echo $row['reference']." accepted by email provider\n";}
 else{$status=$attempt>=8?'needs_review':'retry';$next=gmdate('Y-m-d H:i:s',time()+min(3600,60*2**min($attempt,6)));$pdo->prepare('UPDATE enquiries SET status=?,attempts=?,next_attempt_at=?,last_error=? WHERE id=?')->execute([$status,$attempt,$next,'Provider HTTP '.$code,$row['id']]);fwrite(STDERR,$row['reference']." notification requires retry/review\n");}
}
// Housekeeping for hashed hourly rate-limit files only; enquiries require an agreed retention policy.
foreach(glob($dir.'/limits/*.json')?:[] as $file)if(filemtime($file)<time()-2*86400)unlink($file);
flock($lock,LOCK_UN);fclose($lock);
