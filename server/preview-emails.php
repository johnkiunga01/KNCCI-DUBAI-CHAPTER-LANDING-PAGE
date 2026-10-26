<?php
if(PHP_SAPI!=='cli')exit;
require __DIR__.'/bootstrap.php';
$out=$argv[1]??__DIR__.'/email-previews';if(!is_dir($out))mkdir($out,0700,true);
foreach(definitions() as $f){$answers=[];foreach($f['fields'] as $field){$answers[$field['key']]=match($field['key']){'contactName'=>'Amina Kamau','company'=>'Example Export Company','email'=>'amina@example.com','telephone'=>'+254 700 000 000','quantity'=>'250','unit'=>'kg','shipmentDate'=>'2026-11-15','requiredServices'=>['Cold and frozen storage','Last-mile delivery'],'membershipCategory'=>'Gold',default=>'Sample '.$field['label']};}$row=['answers'=>json_encode($answers),'reference'=>'KNCCI-PREVIEW-'.$f['requestType'],'created_at'=>'2026-10-08 09:00:00'];$message=email_message($row,$f);file_put_contents($out.'/'.$f['requestType'].'.html',$message['html']);file_put_contents($out.'/'.$f['requestType'].'.txt',$message['text']);}
echo "Five HTML and plain-text previews generated with fictional applicant details.\n";
