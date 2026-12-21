<?php
require __DIR__.'/base.php';
sessionStart();
$setup=!isset($db['password']);
if($setup&&!file_exists($dir.'/START.txt')){
 if(file_put_contents($dir.'/START.txt',bin2hex(random_bytes(12)))!==24)fail('Нет прав для создания кода',500);
}
if($_SERVER['REQUEST_METHOD']==='GET'){
 if($setup||empty($_SESSION['owner']))send(['auth'=>$setup?'setup':'login','csrf'=>$_SESSION['csrf']]);
 send(responseData());
}
if($_SERVER['REQUEST_METHOD']!=='POST')fail('POST',405);
checkCsrf($_SERVER['HTTP_X_CSRF_TOKEN']??null);
$a=input();$op=$a['op']??'';
if($op==='login'){
 if($setup){
  checkPass($a['pin']??null,true);
  $pass=$a['password']??'';
  if(!is_string($pass)||strlen($pass)<12||strlen($pass)>72)fail('Пароль должен занимать от 12 до 72 байт.');
  $db['site']=$base;
  $db['password']=password_hash($pass,PASSWORD_DEFAULT);
 }else checkPass($a['password']??null);
 save();
 if($setup)unlink($dir.'/START.txt');
 session_regenerate_id(true);
 $_SESSION=['owner'=>true,'until'=>time()+86400*7,'csrf'=>keygen()];
 send(responseData());
}
if($setup||empty($_SESSION['owner']))fail('Войди заново. Скопируй несохранённый ответ перед обновлением.',401);
if($op==='logout'){session_destroy();send([]);}
if($op==='enable'||$op==='disable'){
 checkPass($a['password']??null);
 unset($db['client'],$db['oauth'],$db['code']);
 $extra=[];
 if($op==='enable'){
  $secret=keygen();
  $db['client']=fingerprint($secret);
  $extra=['secret'=>$secret];
 }
 save();send(responseData()+$extra);
}
if($op!=='save'||!is_array($a['s']??null))fail('Запрос не распознан.');
if(($a['rev']??-1)!==$db['rev'])fail('Другая вкладка изменила данные. Скопируй ответ и обнови страницу.',409);
$s=$a['s'];
if(!empty($db['s']['start'])&&($s['start']??'')!==$db['s']['start'])fail('Дата старта уже задана.',409);
if(isset($s['start'])&&empty($db['s']['start']))$s['start']=date('Y-m-d');
$db['s']=$s;
$db['rev']++;save();send(responseData());
