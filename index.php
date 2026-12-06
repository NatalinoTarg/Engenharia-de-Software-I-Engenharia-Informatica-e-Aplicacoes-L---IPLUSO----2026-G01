<?php
session_start();
$logado = isset($_SESSION['user_id']);
?>
<!DOCTYPE html>
<html lang="pt-PT">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>BURAKA – Reporta buracos na estrada</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;800&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css">
<script type="importmap">
   		{"imports": {"leaflet": "https://cdn.jsdelivr.net/npm/leaflet@2.0.0-beta.5/dist/leaflet.js"}}
</script>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
</head>
<body>

<header class="topo">
  <a href="#inicio" class="logo">BURAKA</a>
  <nav aria-label="Principal">
  <a href="#recentes">Buracos recentes</a>
  <?php if ($logado): ?>
    <span>Olá, <?= htmlspecialchars($_SESSION['username']) ?></span>
    <a class="btn btn-contorno" href="logout.php">Terminar sessão</a>
  <?php else: ?>
    <button class="btn btn-texto" data-abrir="login">Iniciar sessão</button>
    <button class="btn btn-amarelo" data-abrir="registo">Criar conta</button>
  <?php endif; ?>
</nav>
</header>

<main id="inicio">
  <section class="hero">
    <div class="hero-texto">
      <h1>BURAKA</h1>
      <p class="lema">Viste um buraco na estrada? Fotografa, marca no mapa e avisa toda a gente.</p>
      <?php if ($logado): ?>
      <?php else: ?>
        <div class="hero-acoes">
          <button class="btn btn-amarelo btn-grande" data-abrir="registo">Criar conta</button>
          <button class="btn btn-contorno btn-grande" data-abrir="login">Já tenho conta</button>
        </div>
      <?php endif; ?>
      
    </div>
    <div>
      <img src="buraco.jpg">
    </div>
  </section>

  <section class="faixa" aria-label="Números">
    <div><strong id="n-reportados">0</strong><span>buracos reportados</span></div>
    <div><strong id="n-reparados">0</strong><span>reparações confirmadas</span></div>
    <div><strong id="n-abertos">0</strong><span>ainda por reparar</span></div>
  </section>

  <section class="secao" id="como-funciona">
    <h2>Do buraco à reparação, em quatro estados</h2>
    <ol class="passos">
      <li><h3>Reportado</h3><p>Um cidadão regista o buraco com foto e localização.</p></li>
      <li><h3>Confirmado</h3><p>Outros cidadãos juntam fotos novas e confirmam que ainda lá está.</p></li>
      <li><h3>Reparado</h3><p>Alguém comunica a reparação com foto. Fica a aguardar verificação.</p></li>
      <li><h3>Fechado</h3><p>A reparação é confirmada pela comunidade. Se for contestada, o registo reabre.</p></li>
    </ol>
  </section>

  <section class="secao" id="recentes">
    <h2>Buracos recentes</h2>
    <div class="mapa" id="mapa" style="overflow: hidden;"></div>
  </section>
</main>

<footer class="rodape">
  <strong>BURAKA</strong>
</footer>

<!-- Janela de login / registo -->
<div class="fundo" id="fundo" hidden>
  <div class="janela" role="dialog" aria-modal="true" aria-labelledby="titulo-janela">
    <button class="fechar" id="fechar" aria-label="Fechar">×</button>
    <div class="separadores" role="tablist">
      <button role="tab" id="tab-login" aria-controls="form-login">Iniciar sessão</button>
      <button role="tab" id="tab-registo" aria-controls="form-registo">Criar conta</button>
    </div>
    <h2 id="titulo-janela" class="so-leitores">Acesso à conta</h2>

    <form id="form-login" novalidate>
      <label>Email
        <input type="email" name="email" autocomplete="email" required>
        <small class="erro"></small>
      </label>
      <label>Palavra-passe
        <input type="password" name="password" autocomplete="current-password" required>
        <small class="erro"></small>
      </label>
      <button class="btn btn-amarelo btn-largo" type="submit">Iniciar sessão</button>
      <p class="trocar">Ainda não tens conta? <button type="button" class="link" data-abrir="registo">Criar conta</button></p>
    </form>

    <form  id="form-registo" novalidate hidden>
      <label>Nome de utilizador
        <input type="text" name="username" autocomplete="username" required minlength="3">
        <small class="erro"></small>
      </label>
      <label>Email
        <input type="email" name="email" autocomplete="email" required>
        <small class="erro"></small>
      </label>
      <label>Palavra-passe
        <input type="password" name="password" autocomplete="new-password" required minlength="8">
        <small class="erro"></small>
      </label>
      <label>Repetir palavra-passe
        <input type="password" name="password2" autocomplete="new-password" required>
        <small class="erro"></small>
      </label>
      <button class="btn btn-amarelo btn-largo" type="submit">Criar conta</button>
      <p class="trocar">Já tens conta? <button type="button" class="link" data-abrir="login">Iniciar sessão</button></p>
    </form>

    <p class="aviso" id="aviso" role="status" hidden></p>
  </div>
</div>

<script type="module" src="script.js"></script>
</body>
</html>
