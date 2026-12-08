<?php
declare(strict_types=1);
require (getenv('KNCCI_SERVER_DIR')?:dirname(__DIR__,2).'/kncci-server').'/bootstrap.php';
try {
 if($_SERVER['REQUEST_METHOD']!=='POST')json_response(405,['error'=>'Use POST']);
 if(!str_starts_with(strtolower($_SERVER['CONTENT_TYPE']??''),'application/json'))json_response(415,['error'=>'Use JSON']);
 check_origin();
 $raw=file_get_contents('php://input',false,null,0,32769);if(strlen($raw)>32768)json_response(413,['error'=>'Request too large']);
 try{$data=json_decode($raw,true,32,JSON_THROW_ON_ERROR);}catch(JsonException){json_response(400,['error'=>'Invalid JSON']);}
 if(!is_array($data))json_response(400,['error'=>'Invalid request']);
 if(!empty($data['website']))json_response(422,['error'=>'Request could not be accepted']);
 $type=$data['requestType']??'';$key=$data['idempotencyKey']??'';
 if(!is_string($type)||!is_string($key)||!preg_match('/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i',$key))json_response(400,['error'=>'Invalid request identity']);
 $form=definition($type);if(!$form||!is_array($data['answers']??null))json_response(400,['error'=>'Unknown request type']);
 [$answers,$errors]=validate_answers($form,$data['answers']);if($errors)json_response(422,['errors'=>$errors]);
 $encoded=json_encode($answers,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE);$hash=hash('sha256',$type.':'.$encoded);$pdo=db();
 $lookup=$pdo->prepare('SELECT reference,payload_hash FROM enquiries WHERE idempotency_key=?');$lookup->execute([$key]);$existing=$lookup->fetch();
 if($existing){if(!hash_equals($existing['payload_hash'],$hash))json_response(409,['error'=>'This request was already received with different answers']);json_response(200,['reference'=>$existing['reference']]);}
 $c=config();if($c['environment']!=='development'&&(!filter_var($c['request_inbox']??'',FILTER_VALIDATE_EMAIL)||empty($c['sender'])||empty($c['resend_api_key'])))json_response(503,['error'=>'Submission service is not yet configured']);
 rate_limit();
 $reference='KNCCI-'.gmdate('Ymd').'-'.strtoupper(bin2hex(random_bytes(5)));$now=gmdate('Y-m-d H:i:s');
 try{$stmt=$pdo->prepare('INSERT INTO enquiries (idempotency_key,reference,request_type,answers,payload_hash,created_at,status,attempts,next_attempt_at) VALUES (?,?,?,?,?,?,?,0,?)');$stmt->execute([$key,$reference,$type,$encoded,$hash,$now,'pending',$now]);}
 catch(PDOException $e){$lookup->execute([$key]);$existing=$lookup->fetch();if(!$existing)throw $e;if(!hash_equals($existing['payload_hash'],$hash))json_response(409,['error'=>'Request conflict']);$reference=$existing['reference'];}
 json_response(201,['reference'=>$reference]);
}catch(Throwable $e){error_log('KNCCI submission failed: '.get_class($e));json_response(503,['error'=>'Please try again shortly']);}
