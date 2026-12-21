<?php
require __DIR__.'/base.php';
const CALLBACK='https://chatgpt.com/connector_platform_oauth_redirect';
const CIMD='https://chatgpt.com/oauth/client.json';
const CLIENT='frontquest';
const SCOPE='study';
$route=$_GET['route']??'';
if($route==='resource')send(['resource'=>$resource,'authorization_servers'=>[$base],'scopes_supported'=>[SCOPE],'bearer_methods_supported'=>['header']]);
if($route==='issuer')send(['issuer'=>$base,'authorization_endpoint'=>$base.'/oauth.php?route=authorize','token_endpoint'=>$base.'/oauth.php?route=token','response_types_supported'=>['code'],'authorization_response_iss_parameter_supported'=>true,'client_id_metadata_document_supported'=>true,'grant_types_supported'=>['authorization_code','refresh_token'],'scopes_supported'=>[SCOPE],'token_endpoint_auth_methods_supported'=>['client_secret_post','client_secret_basic','none'],'code_challenge_methods_supported'=>['S256']]);
if(!isset($db['client']))fail('Включи MCP в профиле FrontQuest.',403);
function oauthError(string $error='invalid_grant'):never{send(['error'=>$error],400);}
function callback(array $params):never{
 global $base;
 header('Location: '.CALLBACK.'?'.http_build_query($params+['iss'=>$base,'state'=>$_GET['state']??'']),true,303);exit;
}
if($route==='authorize'){
 sessionStart();
 $a=$_GET;
 $id=$a['client_id']??'';
 if(!in_array($id,[CLIENT,CIMD],true)||($a['redirect_uri']??'')!==CALLBACK)oauthError('invalid_client');
 if(($a['response_type']??'')!=='code'||($a['code_challenge_method']??'')!=='S256'||!preg_match('/^[A-Za-z0-9_-]{43}$/D',$a['code_challenge']??'')||($a['resource']??$resource)!==$resource||trim($a['scope']??SCOPE)!==SCOPE)callback(['error'=>'invalid_request']);
 if($_SERVER['REQUEST_METHOD']==='POST'){
  checkCsrf($_POST['csrf']??null);
  if(($_POST['choice']??'')!=='ok')callback(['error'=>'access_denied']);
  checkPass($_POST['password']??null);
  $code=keygen();
  $db['code']=['hash'=>fingerprint($code),'id'=>$id,'challenge'=>$a['code_challenge'],'exp'=>time()+120];
  save();callback(['code'=>$code]);
 }
 header('Content-Type: text/html; charset=utf-8');
 ?><!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><title>FrontQuest · Доступ</title>
 <form class="card auth" method="post"><h2>Подключить ChatGPT?</h2><p>Разрешить читать прогресс, ответы и черновики, добавлять задания и разборы. Изменять оценки и удалять данные нельзя. Отозвать доступ можно в профиле.</p><input type="hidden" name="csrf" value="<?=$_SESSION['csrf']?>"><label>Пароль FrontQuest<input type="password" name="password" autocomplete="current-password"></label><button class="primary" name="choice" value="ok">Разрешить</button> <button class="soft" name="choice" value="cancel">Отмена</button></form></html><?php exit;
}
if($route!=='token'||$_SERVER['REQUEST_METHOD']!=='POST')oauthError('invalid_request');
$a=$_POST;
$id=$a['client_id']??'';$secret=$a['client_secret']??'';
$header=$_SERVER['HTTP_AUTHORIZATION']??$_SERVER['REDIRECT_HTTP_AUTHORIZATION']??'';
if(str_starts_with($header,'Basic '))[$id,$secret]=array_pad(explode(':',(string)base64_decode(substr($header,6)),2),2,'');
if($id!==CIMD&&($id!==CLIENT||!hash_equals($db['client'],fingerprint($secret))))oauthError('invalid_client');
if(($a['resource']??$resource)!==$resource)oauthError('invalid_target');
switch($a['grant_type']??''){
 case 'authorization_code':
 $c=$db['code']??[];
 $challenge=rtrim(strtr(base64_encode(hash('sha256',$a['code_verifier']??'',true)),'+/','-_'),'=');
 if(($c['exp']??0)<time()||$c['id']!==$id||!hash_equals($c['hash'],fingerprint($a['code']??''))||($a['redirect_uri']??'')!==CALLBACK||!preg_match('/^[a-zA-Z0-9._~-]{43,128}$/D',$a['code_verifier']??'')||!hash_equals($c['challenge'],$challenge))oauthError();
 unset($db['code']);break;
 case 'refresh_token':
 $old=$db['oauth']??[];
 if(($old['refreshExp']??0)<time()||$old['id']!==$id||!hash_equals($old['refresh'],fingerprint($a['refresh_token']??'')))oauthError();
 break;
 default:oauthError('unsupported_grant_type');
}
$access=keygen();$refresh=keygen();
$db['oauth']=['id'=>$id,'hash'=>fingerprint($access),'expires'=>time()+3600,'refresh'=>fingerprint($refresh),'refreshExp'=>time()+2592000];
save();send(['access_token'=>$access,'token_type'=>'Bearer','expires_in'=>3600,'refresh_token'=>$refresh,'scope'=>SCOPE]);
