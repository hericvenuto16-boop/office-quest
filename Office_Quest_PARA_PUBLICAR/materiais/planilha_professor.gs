/* ============================================================================
   OFFICE QUEST — planilha do professor (Google Sheets + Apps Script)
   ----------------------------------------------------------------------------
   O que este script faz
   1. Recebe o progresso que cada aluno envia pelo app (POST do próprio navegador).
   2. Grava uma linha por envio na aba "Progresso" e mantém um resumo por aluno
      na aba "Alunos" (sempre com o último envio).
   3. Cria o menu "Office Quest" na planilha, com:
        • Gerar links de convite  -> devolve o link pronto de cada aluno
        • Relatório da turma      -> tabela de situação (em dia / parado / concluído)
        • Baixar backup (JSON)    -> arquivo para importar no Painel do professor
        • Limpar tudo             -> apaga os registros (cuidado)
   ----------------------------------------------------------------------------
   COMO INSTALAR (5 minutos)
   1. Crie uma planilha no Google Sheets chamada "Office Quest — Turma".
   2. Menu Extensões > Apps Script. Apague o conteúdo e cole este arquivo.
   3. Salve (Ctrl+S). Na linha CONFIG abaixo, ajuste APP_URL se quiser.
   4. Clique em Implantar > Nova implantação > tipo "App da Web".
        Executar como: Eu
        Quem pode acessar: Qualquer pessoa
      Autorize e copie o endereço que termina em /exec.
   5. Volte na planilha, recarregue a página: aparece o menu "Office Quest".
      Use "Office Quest > 1. Configurar endereço do app" e cole o endereço /exec.
   6. Use "Office Quest > 2. Gerar links de convite" e informe os nomes.
   ============================================================================ */

var CONFIG = {
  ABA_PROGRESSO: 'Progresso',
  ABA_ALUNOS: 'Alunos',
  APP_URL: '',          // ex.: https://professor.github.io/office-quest/Office_Quest_App_Completo.html
  WEBAPP: ''            // preenchido pelo menu (endereço /exec)
};

var CAB_PROGRESSO = ['quando', 'aluno', 'email', 'token', 'diasConcluidos', 'progresso', 'xp',
  'nivel', 'badges', 'revisao', 'prova', 'sequencia', 'fasesOk', 'ultimoDiario'];

var CAB_ALUNOS = ['aluno', 'email', 'token', 'primeiroEnvio', 'ultimoEnvio', 'fasesDia',
  'progresso', 'xp', 'nivel', 'badges', 'revisao', 'prova', 'situacao', 'fasesConcluidas'];

/* ---------------------------------------------------------------- MENU */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Office Quest')
    .addItem('1. Configurar endereço do app', 'menuConfigurar')
    .addItem('2. Gerar links de convite', 'menuLinks')
    .addItem('3. Atualizar resumo da turma', 'menuResumo')
    .addSeparator()
    .addItem('Relatório da turma', 'menuRelatorio')
    .addItem('Baixar backup (JSON)', 'menuBackup')
    .addItem('Limpar registros', 'menuLimpar')
    .addToUi();
}

/* ------------------------------------------------- RECEBER O APP (POST) */
function doPost(e) {
  try {
    var dados = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!dados || !dados.aluno) return saida({ ok: false, erro: 'sem nome de aluno' });
    registrar(dados);
    return saida({ ok: true });
  } catch (err) {
    return saida({ ok: false, erro: String(err) });
  }
}

/* GET: serve para testar no navegador e para baixar o backup */
function doGet(e) {
  var acao = (e && e.parameter && e.parameter.acao) || '';
  if (acao === 'backup') {
    return ContentService.createTextOutput(JSON.stringify(backupJSON()))
      .setMimeType(ContentService.MimeType.JSON);
  }
  return saida({ ok: true, app: 'Office Quest', mensagem: 'Planilha ativa. Cole este endereço no Painel do professor.' });
}

function saida(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ------------------------------------------------------------ REGISTRO */
function registrar(d) {
  var ss = SpreadsheetApp.getActive();
  var sh = aba(ss, CONFIG.ABA_PROGRESSO, CAB_PROGRESSO);
  var fasesOk = (d.dias || []).filter(function (x) { return x.ok; }).map(function (x) { return x.dia; }).join(', ');
  var diario = (d.diario || []);
  var ultimo = diario.length ? diario[diario.length - 1] : null;

  sh.appendRow([
    new Date(),
    d.aluno || '',
    d.email || '',
    d.token || '',
    Number(d.diasConcluidos) || 0,
    Number(d.progresso) || 0,
    Number(d.xp) || 0,
    d.nivel || '',
    Number(d.badges) || 0,
    d.revisao || '',
    d.prova || '',
    Number(d.sequencia) || 0,
    fasesOk,
    ultimo ? ('dia ' + (ultimo.dia || '?') + ': ' + String(ultimo.aprendi || '').slice(0, 120)) : ''
  ]);
  atualizarAluno(ss, d, fasesOk);
}

function atualizarAluno(ss, d, fasesOk) {
  var sh = aba(ss, CONFIG.ABA_ALUNOS, CAB_ALUNOS);
  var valores = sh.getDataRange().getValues();
  var linha = -1;
  for (var i = 1; i < valores.length; i++) {
    if (String(valores[i][0]).trim().toLowerCase() === String(d.aluno).trim().toLowerCase()) { linha = i + 1; break; }
  }
  var dias = Number(d.diasConcluidos) || 0;
  var situacao = dias >= 15 ? 'CONCLUÍDO' : 'EM DIA';
  var agora = new Date();
  if (linha > 0) {
    sh.getRange(linha, 2, 1, 11).setValues([[
      d.email || valores[linha - 1][1], d.token || valores[linha - 1][2], valores[linha - 1][3],
      agora, dias, Number(d.progresso) || 0, Number(d.xp) || 0, d.nivel || '',
      Number(d.badges) || 0, d.revisao || '', d.prova || ''
    ]]);
    sh.getRange(linha, 13).setValue(situacao);
    sh.getRange(linha, 14).setValue(fasesOk);
  } else {
    sh.appendRow([d.aluno, d.email || '', d.token || '', agora, agora, dias, Number(d.progresso) || 0,
      Number(d.xp) || 0, d.nivel || '', Number(d.badges) || 0, d.revisao || '', d.prova || '', situacao, fasesOk]);
  }
}

/* ---------------------------------------------------------------- ABAS */
function aba(ss, nome, cabecalho) {
  var sh = ss.getSheetByName(nome);
  if (!sh) sh = ss.insertSheet(nome);
  if (sh.getLastRow() === 0) {
    sh.appendRow(cabecalho);
    sh.getRange(1, 1, 1, cabecalho.length).setFontWeight('bold').setBackground('#1F4E79').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
  }
  return sh;
}

/* --------------------------------------------------------------- LINKS */
function codigoConvite(nome, token, webapp) {
  var payload = JSON.stringify({ n: nome, t: token, w: webapp });
  return Utilities.base64EncodeWebSafe(payload).replace(/=+$/, '');
}

function menuLinks() {
  var ui = SpreadsheetApp.getUi();
  var r1 = ui.prompt('Gerar links de convite', 'Escreva os nomes dos alunos, um por linha:', ui.ButtonSet.OK_CANCEL);
  if (r1.getSelectedButton() !== ui.Button.OK) return;
  var texto = r1.getResponseText();
  var r2 = ui.prompt('Token da turma', 'Ex.: TURMA1 (o mesmo para todos os alunos)', ui.ButtonSet.OK_CANCEL);
  if (r2.getSelectedButton() !== ui.Button.OK) return;
  var token = (r2.getResponseText() || 'TURMA1').toUpperCase();
  var webapp = CONFIG.WEBAPP || PropertiesService.getDocumentProperties().getProperty('WEBAPP') || '';
  var app = CONFIG.APP_URL || PropertiesService.getDocumentProperties().getProperty('APP_URL') || '';
  if (!webapp || !app) { ui.alert('Configure antes: menu Office Quest > 1. Configurar endereço do app.'); return; }

  var linhas = texto.split('\n').map(function (x) { return x.trim(); }).filter(String);
  var saida = linhas.map(function (n) {
    return n + '\n' + app + '?c=' + codigoConvite(n, token, webapp) + '\n';
  }).join('\n');

  var sh = SpreadsheetApp.getActive().getSheetByName('Links') || SpreadsheetApp.getActive().insertSheet('Links');
  sh.clear();
  sh.getRange(1, 1, 1, 3).setValues([['aluno', 'link de convite', 'token']]).setFontWeight('bold');
  linhas.forEach(function (n, i) {
    sh.getRange(i + 2, 1).setValue(n);
    sh.getRange(i + 2, 2).setValue(app + '?c=' + codigoConvite(n, token, webapp));
    sh.getRange(i + 2, 3).setValue(token);
  });
  sh.autoResizeColumns(1, 3);
  ui.alert('Pronto: ' + linhas.length + ' link(s) na aba "Links".\nCopie a coluna B e envie um para cada aluno.');
}

function menuConfigurar() {
  var ui = SpreadsheetApp.getUi();
  var r1 = ui.prompt('Endereço do app da Web (planilha)', 'Cole o endereço que termina em /exec:', ui.ButtonSet.OK_CANCEL);
  if (r1.getSelectedButton() !== ui.Button.OK) return;
  var r2 = ui.prompt('Endereço público do app (Office Quest)', 'Ex.: https://professor.github.io/office-quest/Office_Quest_App_Completo.html', ui.ButtonSet.OK_CANCEL);
  var props = PropertiesService.getDocumentProperties();
  props.setProperty('WEBAPP', r1.getResponseText().trim());
  props.setProperty('APP_URL', r2.getResponseText().trim());
  CONFIG.WEBAPP = r1.getResponseText().trim();
  CONFIG.APP_URL = r2.getResponseText().trim();
  ui.alert('Configuração salva.');
}

/* ------------------------------------------------------------- RESUMO */
function menuResumo() { resumoTurma(); }

function resumoTurma() {
  var ss = SpreadsheetApp.getActive();
  var sh = aba(ss, CONFIG.ABA_ALUNOS, CAB_ALUNOS);
  var valores = sh.getDataRange().getValues();
  var agora = new Date();
  for (var i = 1; i < valores.length; i++) {
    var ultimo = valores[i][4] ? new Date(valores[i][4]) : null;
    var dias = Number(valores[i][5]) || 0;
    var parado = ultimo ? (agora - ultimo) / 86400000 : 99;
    var sit = dias >= 15 ? 'CONCLUÍDO' : (parado >= 3 ? 'PARADO' : 'EM DIA');
    sh.getRange(i + 1, 13).setValue(sit);
  }
}

function menuRelatorio() {
  resumoTurma();
  var sh = SpreadsheetApp.getActive().getSheetByName(CONFIG.ABA_ALUNOS);
  sh.sort(7, false); // por progresso
  SpreadsheetApp.getActive().toast('Relatório atualizado: ordenado por progresso.', 'Office Quest', 5);
}

/* ------------------------------------------------------------- BACKUP */
function backupJSON() {
  var sh = SpreadsheetApp.getActive().getSheetByName(CONFIG.ABA_PROGRESSO);
  if (!sh) return [];
  return sh.getDataRange().getValues().map(function (linha) {
    return linha.map(function (c) { return c instanceof Date ? c.toISOString() : c; });
  });
}

function menuBackup() {
  var json = JSON.stringify(backupJSON());
  var blob = Utilities.newBlob(json, 'application/json', 'office-quest-backup-' + Utilities.formatDate(new Date(), 'GMT-3', 'yyyy-MM-dd') + '.json');
  var url = DriveApp.createFile(blob).getUrl();
  SpreadsheetApp.getUi().alert('Backup gerado.\nAbra e baixe aqui:\n' + url + '\n\nDepois importe no app em Painel do professor > 1. Importar resultado.');
}

function menuLimpar() {
  var ui = SpreadsheetApp.getUi();
  if (ui.alert('Limpar registros?', 'Isso apaga as linhas das abas Progresso e Alunos (mantém os cabeçalhos).',
      ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  [CONFIG.ABA_PROGRESSO, CONFIG.ABA_ALUNOS].forEach(function (nome) {
    var sh = SpreadsheetApp.getActive().getSheetByName(nome);
    if (sh && sh.getLastRow() > 1) sh.deleteRows(2, sh.getLastRow() - 1);
  });
}
