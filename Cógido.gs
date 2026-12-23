function doGet(e) {
  return handleRequest(e);
}

function doPost(e) {
  return handleRequest(e);
}

function handleRequest(e) {
  var action = e.parameter.action;
  var output = {};
  
  try {
    if (action === 'getData') {
      output = getCatalogData();
    } else if (action === 'saveBatch') {
      var postData = "";
      if (e.postData && e.postData.contents) {
        postData = JSON.parse(e.postData.contents);
      } else if (e.parameter.data) {
        postData = JSON.parse(e.parameter.data);
      }
      output = saveBatchData(postData.password, postData.items);
    } else {
      output = { status: "API Ativa - Loja do Berne" };
    }
  } catch (err) {
    console.error(err); // detalhes ficam só no log de execuções, não vão para quem chama a API
    output = { success: false, message: "Erro interno no servidor." };
  }
  
  return ContentService.createTextOutput(JSON.stringify(output))
      .setMimeType(ContentService.MimeType.JSON);
}

// Função para buscar, formatar os dados e aplicar a conversão exata das fotos
function getCatalogData() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var rows = sheet.getDataRange().getValues();
  var headers = rows[0];
  
  var colCat = headers.indexOf("Categoria");
  var colNome = headers.indexOf("Nome do Item");
  var colDesc = headers.indexOf("Descrição");
  var colPreco = headers.indexOf("Preço Sugerido");
  var colLink = headers.indexOf("Link da Foto");
  if (colLink === -1) colLink = headers.indexOf("Link da foto");
  var colArquivo = headers.indexOf("Nome do arquivo");
  var colStatus = headers.indexOf("STATUS");
  if (colStatus === -1) colStatus = headers.indexOf("Status");
  
  if (colCat === -1) colCat = 0;
  if (colNome === -1) colNome = 1;
  if (colDesc === -1) colDesc = 2;
  if (colPreco === -1) colPreco = 3;
  if (colLink === -1) colLink = 4;
  if (colArquivo === -1) colArquivo = 5;

  var items = [];
  
  for (var i = 1; i < rows.length; i++) {
    var row = rows[i];
    var nome = row[colNome];
    if (!nome) continue;
    
    var desc = String(row[colDesc] || "");
    var statusVal = colStatus !== -1 ? String(row[colStatus] || "").trim() : "";
    var vendido = statusVal.toUpperCase() === "VENDIDO" || desc.includes("[VENDIDO]");
    
    var rawLinks = String(row[colLink] || "");
    // Lógica exata que você indicou para extração e mapeamento dos links de foto
    var linksArray = rawLinks.split(",").map(function(l) { return l.trim(); }).filter(function(l) { return l !== ""; });
    
    linksArray = linksArray.map(function(link) {
      if (link.includes("drive.google.com")) {
        var match = link.match(/\/d\/(.*?)\//) || link.match(/id=(.*?)(&|$)/);
        if (match && match[1]) {
          return "https://lh3.googleusercontent.com/d/" + match[1];
        }
      }
      return link;
    });

    items.push({
      rowIndex: i + 1,
      categoria: row[colCat],
      nome: nome,
      descricao: desc.replace("[VENDIDO]", "").trim(),
      preco: row[colPreco],
      links: linksArray,
      linkRaw: rawLinks,
      arquivo: row[colArquivo],
      status: vendido ? "VENDIDO" : ""
    });
  }
  
  return items;
}

// Limite de tentativas de senha. O Apps Script não expõe o IP de quem chama, então o limite é GLOBAL:
// MAX_FALHAS erros dentro de JANELA_MS bloqueiam TODAS as tentativas (inclusive a senha certa) por JANELA_MS.
// Consequência: qualquer pessoa pode travar o painel de propósito; para destravar, rode liberarBloqueio().
var MAX_FALHAS = 5;
var JANELA_MS = 15 * 60 * 1000;

// Confere a senha respeitando o limite. Retorna null se ok, ou o objeto de erro a devolver.
function verificarSenhaComLimite(password) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000); // serializa as tentativas; sem isso, requisições paralelas furariam a contagem
  try {
    var props = PropertiesService.getScriptProperties();
    var agora = Date.now();

    if (agora < Number(props.getProperty("bloqueado_ate") || 0)) {
      return { success: false, message: "Muitas tentativas. Tente novamente mais tarde." };
    }

    var adminPassword = props.getProperty("senha_admin");
    if (adminPassword && password === adminPassword) {
      props.deleteProperty("falhas");
      props.deleteProperty("falhas_desde");
      return null;
    }

    // Falha: a contagem recomeça se a primeira falha for mais antiga que a janela
    var desde = Number(props.getProperty("falhas_desde") || 0);
    var falhas = (agora - desde > JANELA_MS) ? 1 : Number(props.getProperty("falhas") || 0) + 1;
    if (falhas === 1) props.setProperty("falhas_desde", String(agora));

    if (falhas >= MAX_FALHAS) {
      props.setProperty("bloqueado_ate", String(agora + JANELA_MS));
      props.deleteProperty("falhas");
      props.deleteProperty("falhas_desde");
    } else {
      props.setProperty("falhas", String(falhas));
    }
    return { success: false, message: "Erro na senha, não tente novamente." };
  } finally {
    lock.releaseLock();
  }
}

// Rode manualmente no editor para encerrar um bloqueio.
function liberarBloqueio() {
  var props = PropertiesService.getScriptProperties();
  props.deleteProperty("bloqueado_ate");
  props.deleteProperty("falhas");
  props.deleteProperty("falhas_desde");
}

// Função de salvamento em lote protegida pela senha das Propriedades do Script
function saveBatchData(password, items) {
  var erroSenha = verificarSenhaComLimite(password);
  if (erroSenha) return erroSenha;
  
  if (!items || !items.length) {
    return { success: false, message: "Nenhum dado enviado para atualização." };
  }
  
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var rows = sheet.getDataRange().getValues();
  var headers = rows[0];
  
  var colCat = headers.indexOf("Categoria") + 1;
  var colNome = headers.indexOf("Nome do Item") + 1;
  var colDesc = headers.indexOf("Descrição") + 1;
  var colPreco = headers.indexOf("Preço Sugerido") + 1;
  var colLink = headers.indexOf("Link da Foto") + 1;
  if (colLink === 0) colLink = headers.indexOf("Link da foto") + 1;
  var colArquivo = headers.indexOf("Nome do arquivo") + 1;
  var colStatus = headers.indexOf("STATUS") + 1;
  if (colStatus === 0) colStatus = headers.indexOf("Status") + 1;

  for (var k = 0; k < items.length; k++) {
    var it = items[k];
    var r = Number(it.rowIndex);
    if (!r || r < 2) continue;
    
    var isVendido = String(it.status).toUpperCase().trim() === "VENDIDO";
    var descFinal = String(it.descricao || "").replace("[VENDIDO]", "").trim();
    if (isVendido) {
      descFinal = "[VENDIDO] " + descFinal;
    }
    
    if (colCat > 0) sheet.getRange(r, colCat).setValue(it.categoria);
    if (colNome > 0) sheet.getRange(r, colNome).setValue(it.nome);
    if (colDesc > 0) sheet.getRange(r, colDesc).setValue(descFinal);
    if (colPreco > 0) sheet.getRange(r, colPreco).setValue(it.preco);
    if (colLink > 0) sheet.getRange(r, colLink).setValue(it.linkRaw);
    if (colArquivo > 0) sheet.getRange(r, colArquivo).setValue(it.arquivo);
    if (colStatus > 0) sheet.getRange(r, colStatus).setValue(isVendido ? "VENDIDO" : "");
  }
  
  return { success: true, message: "OK" };
}