const fs = require('fs');
const fetch = require('node-fetch'); // npm install node-fetch@2

const settingsPath = './gutoxtaz/settings.json';

let settings = { muted: {}, codes: {} };
if (fs.existsSync(settingsPath)) {
  settings = JSON.parse(fs.readFileSync(settingsPath));
} else {
  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
}

function saveSettings() {
  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
}

function generateCode() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

module.exports = async (uwu, m) => {
  // ...
  if (settings[from] && settings[from].antivid && m.message.videoMessage) {
    await uwu.deleteMessage(from, m.key);
    await sendText('Vídeo não permitido neste grupo!');
  }
  // ...
}


// Coloque no topo do uwu.js, antes de qualquer listener ou if
let bloqueioPV = false; // bloqueio desativado por padrão

module.exports = async (uwu, m) => {
  // ...
  if (settings[from] && settings[from].antifake) {
    const user = m.key.participant;
    const numero = user.split('@')[0];
    const regexBR = /^55\d{11}$/;
    const regexPT = /^351\d{9}$/;
    if (!regexBR.test(numero) && !regexPT.test(numero)) {
      await uwu.groupRemove(from, [user]);
      await sendText(`Usuário @${user.split('@')[0]} foi removido por ter um número de telefone inválido!`, { mentions: [user] });
    }
  }
}

module.exports = async (uwu, m) => {
  const from = m.key.remoteJid;
  const sender = m.key.participant || m.key.remoteJid;
  const isGroup = from.endsWith('@g.us');
  const text = m.message?.conversation || m.message?.extendedTextMessage?.text || '';
  const command = text.trim().split(/ +/).shift()?.toLowerCase() || '';
  const args = text.trim().split(/ +/).slice(1);

  const sendText = (txt) => uwu.sendMessage(from, { text: txt }, { quoted: m });
  
  if (!settings[from]) settings[from] = {};
  if (!settings.codes) settings.codes = {};
  if (!settings.codes[sender]) settings.codes[sender] = {};

  // variável global (fora da função)
const avisoJaEnviado = new Set(); // armazena quem já recebeu o aviso

// === COMANDO KICK PERMANENTE ===
if (command === 'kick') {
    if (!m.isGroup) {
        return uwu.sendMessage(from, { text: '❌ Esse comando só funciona em grupo.' }, { quoted: m });
    }

    // Verificar se quem usou é admin
    const groupMetadata = await uwu.groupMetadata(from);
    const groupAdmins = groupMetadata.participants
        .filter(p => p.admin !== null)
        .map(p => p.id);
    const isAdmin = groupAdmins.includes(m.sender);

    if (!isAdmin) {
        return uwu.sendMessage(from, { text: '❌ Apenas administradores podem usar este comando.' }, { quoted: m });
    }

    // Pegar usuário marcado ou por reply
    let targets = [];
    const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
    if (mentioned.length > 0) {
        targets.push(...mentioned);
    } else if (m.message?.extendedTextMessage?.contextInfo?.participant) {
        targets.push(m.message.extendedTextMessage.contextInfo.participant);
    }

    if (targets.length === 0) {
        return uwu.sendMessage(from, { text: '⚠️ Use assim:\n- kick @user\nOu responda à mensagem da pessoa que deseja remover.' }, { quoted: m });
    }

    for (let target of targets) {
        try {
            await uwu.groupParticipantsUpdate(from, [target], "remove");
            await uwu.sendMessage(
                from,
                { text: `✅ Usuário removido permanentemente: @${target.split('@')[0]}`, mentions: [target] },
                { quoted: m }
            );
        } catch (e) {
            console.log("Erro no comando kick:", e);
            await uwu.sendMessage(from, { text: "❌ Não consegui remover o usuário.", mentions: [target] }, { quoted: m });
        }
    }
}


  if (command === '                   ') {
  let agora = new Date()
  let dias = ['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado']
  let meses = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro']
  let mensagensRecentes = {};
let mensagensApagadas = [];
  let diaSemana = dias[agora.getDay()]
  let diaMes = agora.getDate()
  let mes = meses[agora.getMonth()]
  let ano = agora.getFullYear()
  let hora = agora.getHours()
  let minuto = agora.getMinutes()
  let formatado = '📅 *Data de hoje:*\n' +
                  '🗓️ ' + diaMes + ' de ' + mes + ' de ' + ano + ' (' + diaSemana + ')\n' +
                  '⏰ ' + hora.toString().padStart(2, '0') + ':' + minuto.toString().padStart(2, '0')
  return sendText(m.chat, formatado)
}

// === COMANDO BEM-VINDO (ADMIN) ===
if (command === 'bemvindo') {
  if (!isGroup) return sendText('❌ Esse comando só pode ser usado em grupos.');

  const group = await uwu.groupMetadata(from);
  const participante = group.participants.find(p => p.id === sender);
  const isAdm = participante?.admin === 'admin' || participante?.admin === 'superadmin';

  if (!isAdm) return sendText('❌ Apenas administradores podem usar este comando.');

  if (!settings[from]) settings[from] = {};

  const status = (args[0] || '').toLowerCase();
  if (status === 'on') {
    settings[from].bemvindo = true;
    settings[from].apagalink = true; // 👈 junto com bem-vindo já liga apagar link
    saveSettings();
    return sendText('✅ Função *bem-vindo (apresentação por link)* ativada neste grupo.');
  } else if (status === 'off') {
    settings[from].bemvindo = false;
    settings[from].apagalink = false; // 👈 desliga apagar link junto
    saveSettings();
    return sendText('❌ Função *bem-vindo (apresentação por link)* desativada neste grupo.');
  } else {
    const ativo = settings[from].bemvindo ? '✅ Ativado' : '❌ Desativado';
    return sendText(`📌 Status da função *bem-vindo*: ${ativo}\n\nUse: bemvindo on / bemvindo off`);
  }
}


// === CONTROLE GLOBAL ===
if (!global.jaDeuBoasVindas) global.jaDeuBoasVindas = new Set();
if (!global.apresentacao) global.apresentacao = {};
if (!global.banidos) global.banidos = new Set();
if (!global.ultimaMsg) global.ultimaMsg = {}; // 👈 salvar última msg p/ apagar link

// === EVENTO DE ENTRADA NO GRUPO ===
uwu.ev.on('group-participants.update', async (update) => {
  try {
    const { id, participants, action, author } = update;

    // só funciona se bem-vindo estiver ativado
    if (!settings[id]?.bemvindo) return;

    if (action === 'add') {
      for (let user of participants) {
        // 👉 Só dispara se a pessoa entrou sozinha pelo link
        if (author && !author.endsWith('@g.us')) continue;

        if (global.jaDeuBoasVindas.has(user + id)) continue;
        global.jaDeuBoasVindas.add(user + id);

        const numero = user.split('@')[0];

        // === ANTIFAKE ===
        if (!numero.startsWith('55')) {
          try {
            await uwu.groupParticipantsUpdate(id, [user], 'remove');
            await uwu.sendMessage(id, {
              text: `🚫 Usuário @${numero} removido automaticamente (antifake: número não é do Brasil).`,
              mentions: [user]
            });
            global.banidos.add(user);
          } catch (e) {
            console.log('Erro ao remover antifake:', e);
          }
          continue;
        }

        // === Mensagem de apresentação ===
        await uwu.sendMessage(id, {
          text: `👋 Olá @${numero}, seja bem-vindo(a)!\n\n📌 Para continuar no grupo, você deve se apresentar:\n🖼️ Foto sua\n👤 Nome\n🎂 Idade\n🏙️ Cidade\n\n⏰ Você tem 2 minutos para se apresentar ou será removido(a).`,
          mentions: [user]
        });

        // cria timeout de kick
        global.apresentacao[user] = {
          groupId: id,
          timeout: setTimeout(async () => {
            try {
              await uwu.groupParticipantsUpdate(id, [user], 'remove');
              delete global.apresentacao[user];
              global.banidos.add(user);

              // 🚫 Se função apagalink estiver on → apaga última msg dele
              if (settings[id]?.apagalink && global.ultimaMsg[user]) {
                await uwu.sendMessage(id, { delete: global.ultimaMsg[user] });
                delete global.ultimaMsg[user];
              }

              uwu.sendMessage(id, {
                text: `❌ @${numero} foi removido(a) por não se apresentar.`,
                mentions: [user]
              });
            } catch (e) {
              console.log('Erro ao remover:', e);
            }
          }, 2 * 60 * 1000) // 2 minutos
        };

        // limpa controle depois de 1 hora
        setTimeout(() => global.jaDeuBoasVindas.delete(user + id), 60 * 60 * 1000);
      }
    }
  } catch (e) {
    console.log('Erro no evento de boas-vindas:', e);
  }
});

// === MONITORAR MENSAGENS ===
uwu.ev.on('messages.upsert', async (m) => {
  try {
    const msg = m.messages[0];
    if (!msg.message) return;

    const from = msg.key.remoteJid;
    const sender = msg.key.participant || msg.key.remoteJid;
    const isGroup = from.endsWith('@g.us');

    // 🔎 salvar última mensagem do usuário (para apagar depois se banido)
    global.ultimaMsg[sender] = msg.key;

    // pega qualquer texto, seja normal ou legenda de mídia
    const texto =
      (msg.message.conversation ||
       msg.message.extendedTextMessage?.text ||
       msg.message.imageMessage?.caption ||
       msg.message.videoMessage?.caption ||
       msg.message.documentMessage?.caption ||
       '').trim();

    // 🚫 SE BANIDO → APAGA MENSAGEM AUTOMÁTICA
    if (global.banidos.has(sender)) {
      try {
        await uwu.sendMessage(from, { delete: msg.key });
      } catch (e) {
        console.log('Erro ao apagar msg de banido:', e);
      }
      return;
    }

    // ✅ Usuário se apresentou (texto ou legenda de mídia)
    if (isGroup && global.apresentacao && global.apresentacao[sender]) {
      const numero = sender.split('@')[0];
      if (texto) {
        clearTimeout(global.apresentacao[sender].timeout);
        delete global.apresentacao[sender];

        await uwu.sendMessage(from, {
          text: `✅ Obrigado por se apresentar, bem-vindo(a) @${numero}!`,
          mentions: [sender]
        });
      }
    }

    // ✅ Comando secreto "2" → ADM libera manualmente
    if (isGroup && texto === '2' && global.apresentacao) {
      const group = await uwu.groupMetadata(from);
      const participante = group.participants.find(p => p.id === sender);
      const isAdm = participante?.admin === 'admin' || participante?.admin === 'superadmin';
      if (!isAdm) return;

      const pendentes = Object.keys(global.apresentacao);
      if (pendentes.length > 0) {
        const alvo = pendentes[pendentes.length - 1];
        clearTimeout(global.apresentacao[alvo].timeout);
        delete global.apresentacao[alvo];

        await uwu.sendMessage(from, {
          text: `✅ @${alvo.split('@')[0]} foi liberado manualmente pelo ADM.`,
          mentions: [alvo]
        });
      }
    }

  } catch (e) {
    console.log('Erro ao verificar apresentação/liberação:', e);
  }
});

// Variável global para controlar anti-PV
let antiPvAtivado = false; // inicia ativado

// === COMANDO PARA ATIVAR / DESATIVAR ANTI-PV ===
if (command === 'antipv') {
    const dono = ['558796202038@s.whatsapp.net']; // dono
    if (!dono.includes(m.sender)) {
        return; // só dono pode usar
    }

    if (!args[0]) {
        return uwu.sendMessage(from, { text: '⚠️ Use: !antipv on ou !antipv off' }, { quoted: m });
    }

    const acao = args[0].toLowerCase();
    if (acao === 'on') {
        antiPvAtivado = true;
        console.log('✅ Anti-PV ativado');
        return uwu.sendMessage(from, { text: '✅ Anti-PV ativado' }, { quoted: m });
    } else if (acao === 'off') {
        antiPvAtivado = false;
        console.log('❌ Anti-PV desativado');
        return uwu.sendMessage(from, { text: '❌ Anti-PV desativado' }, { quoted: m });
    } else {
        return uwu.sendMessage(from, { text: '⚠️ Use apenas "on" ou "off".' }, { quoted: m });
    }
}

// === ANTI-PV AUTOMÁTICO ===
if (antiPvAtivado && !m.isGroup) {
    const dono = ['558796202038@s.whatsapp.net'];
    if (!dono.includes(m.sender)) {
        try {
            await uwu.updateBlockStatus(m.sender, 'block');
            console.log(`Bloqueado por anti-PV: ${m.sender}`);
        } catch (e) {
            console.log('Erro ao bloquear por anti-PV:', e);
        }
    }
}

// === ADICIONAR À BLACKLIST (APENAS ADM) ===
if (command === 'addlista') {
  if (!isGroup) return sendText('❌ Esse comando só pode ser usado em grupos.');

  const participante = (await uwu.groupMetadata(from)).participants.find(p => p.id === sender);
  const isAdm = participante?.admin === 'admin' || participante?.admin === 'superadmin';
  if (!isAdm) return sendText('❌ Apenas administradores podem usar este comando.');

  let alvo;

  // pega alvo por menção
  if (m.message.extendedTextMessage?.contextInfo?.mentionedJid?.length) {
    alvo = m.message.extendedTextMessage.contextInfo.mentionedJid[0];
  } 
  // pega alvo pelo número
  else if (args[0]) {
    let numero = args[0].replace(/\D/g, '');
    if (!numero.endsWith('@s.whatsapp.net')) numero += '@s.whatsapp.net';
    alvo = numero;
  } else {
    return sendText('📌 Marque o usuário ou digite o número completo para adicionar à blacklist.');
  }

  if (!settings.blacklist) settings.blacklist = [];
  if (settings.blacklist.includes(alvo)) return sendText('⚠️ Usuário já está na blacklist.');

  settings.blacklist.push(alvo);
  saveSettings();

  // remove do grupo se estiver presente
  try {
    const group = await uwu.groupMetadata(from);
    const membroAtual = group.participants.find(p => p.id === alvo);
    if (membroAtual) {
      await uwu.groupParticipantsUpdate(from, [alvo], 'remove');
      await sendText(`🚫 @${alvo.split('@')[0]} adicionado à blacklist e removido do grupo.`, { mentions: [alvo] });
    } else {
      await sendText(`🚫 @${alvo.split('@')[0]} adicionado à blacklist.`, { mentions: [alvo] });
    }
  } catch (e) {
    console.log('Erro ao remover usuário:', e);
    await sendText(`🚫 @${alvo.split('@')[0]} adicionado à blacklist, mas não foi possível removê-lo do grupo.`, { mentions: [alvo] });
  }
}

// === REMOVER DA BLACKLIST (APENAS ADM) ===
if (command === 'removelista') {
  if (!isGroup) return sendText('❌ Esse comando só pode ser usado em grupos.');

  const participante = (await uwu.groupMetadata(from)).participants.find(p => p.id === sender);
  const isAdm = participante?.admin === 'admin' || participante?.admin === 'superadmin';
  if (!isAdm) return sendText('❌ Apenas administradores podem usar este comando.');

  let alvo;

  if (m.message.extendedTextMessage?.contextInfo?.mentionedJid?.length) {
    alvo = m.message.extendedTextMessage.contextInfo.mentionedJid[0];
  } else if (args[0]) {
    let numero = args[0].replace(/\D/g, '');
    if (!numero.endsWith('@s.whatsapp.net')) numero += '@s.whatsapp.net';
    alvo = numero;
  } else {
    return sendText('📌 Marque o usuário ou digite o número completo para remover da blacklist.');
  }

  if (!settings.blacklist || !settings.blacklist.includes(alvo)) return sendText('⚠️ Usuário não está na blacklist.');

  settings.blacklist = settings.blacklist.filter(u => u !== alvo);
  saveSettings();

  return sendText(`✅ @${alvo.split('@')[0]} removido da blacklist.`, { mentions: [alvo] });
}

// === REMOVER AUTOMATICAMENTE USUÁRIOS DA BLACKLIST (1 AVISO) ===
uwu.ev.on('group-participants.update', async (update) => {
  try {
    const { id, participants, action } = update;

    if (!settings.blacklist) settings.blacklist = [];
    if (action !== 'add') return;

    for (let user of participants) {
      if (settings.blacklist.includes(user)) {
        try {
          // remove do grupo
          await uwu.groupParticipantsUpdate(id, [user], 'remove');

          // envia apenas 1 aviso
          if (!global.avisosBlacklist) global.avisosBlacklist = new Set();
          if (!global.avisosBlacklist.has(user)) {
            global.avisosBlacklist.add(user);
            await uwu.sendMessage(id, {
              text: `🚫 @${user.split('@')[0]} está na blacklist e foi removido automaticamente.`,
              mentions: [user]
            });
          }
        } catch (e) {
          console.log('Erro ao remover usuário da blacklist:', e);
        }
      }
    }
  } catch (e) {
    console.log('Erro no evento de blacklist:', e);
  }
});

// === COMANDO PARA ALTERAR NOME DO BOT ===
if (command === 'setname') {
  // apenas o dono do bot pode usar
  const dono = ['558796202038@s.whatsapp.net'];
  if (!dono.includes(sender)) return sendText('❌ Apenas o dono do bot pode alterar o nome.');

  const novoNome = args.join(' ');
  if (!novoNome) return sendText('📌 Use: setname <novo nome>');

  try {
    await uwu.updateProfileName(novoNome);
    return sendText(`✅ Nome do bot alterado para: *${novoNome}*`);
  } catch (e) {
    console.log('Erro ao alterar nome do bot:', e);
    return sendText('❌ Ocorreu um erro ao alterar o nome do bot.');
  }
}

// === COMANDO PARA ADICIONAR LINK NO PERFIL DO BOT (STATUS / ABOUT) ===
if (command === 'setrecado') {
  // apenas o dono do bot pode usar
  const dono = ['558796202038@s.whatsapp.net'];
  if (!dono.includes(sender)) return sendText('❌ Apenas o dono do bot pode alterar o link.');

  const link = args.join(' ');
  if (!link) return sendText('📌 Use: setlink <link da rede social>');

  try {
    await uwu.updateProfileStatus(link);
    return sendText(`✅ Link do perfil atualizado para: *${link}*`);
  } catch (e) {
    console.log('Erro ao alterar link do perfil:', e);
    return sendText('❌ Ocorreu um erro ao atualizar o link do perfil.');
  }
}



// === FUNÇÃO DE BLOQUEIO AUTOMÁTICO ===
uwu.ev.on('messages.upsert', async ({ messages }) => {
  const m = messages[0];
  if (!m.message) return;

  const from = m.key.remoteJid;

  // Só executa se estiver ativado e for mensagem PV
  if (bloqueioPV && !from.endsWith('@g.us')) {
    // Bloqueia todos exceto o dono
    if (from !== dono) {
      try {
        await uwu.updateBlockStatus(from, 'block'); // bloqueia o número
        console.log(`🚫 Usuário ${from} bloqueado automaticamente no PV.`);
      } catch (e) {
        console.error('Erro ao bloquear:', e);
      }
    }
  }
});


// === COMANDO PARA ADICIONAR NÚMERO DE TELEFONE NO STATUS DO BOT ===
if (command === 'setnumero') {
  const dono = ['558796202038@s.whatsapp.net']; // só dono pode usar
  if (!dono.includes(sender)) return sendText('❌ Apenas o dono do bot pode alterar o número.');

  const numero = args.join(' ');
  if (!numero) return sendText('📌 Use: setnumero <número com DDD, ex: 5587999999999>');

  // limite de 139 caracteres ainda se aplica no status
  const maxChars = 139;
  if (numero.length > maxChars) return sendText(`❌ Número muito grande, limite de ${maxChars} caracteres.`);

  try {
    await uwu.updateProfileStatus(`📞 Contato: ${numero}`);
    return sendText(`✅ Número de telefone do perfil atualizado para: *${numero}*`);
  } catch (e) {
    console.log('Erro ao atualizar número no perfil:', e);
    return sendText('❌ Ocorreu um erro ao atualizar o número do perfil.');
  }
}


  if (command === '                   ') {
  if (!m.isGroup) return m.reply('❌ Este comando só pode ser usado em grupos.')

  let participantes = Object.entries(global.participantes || {})
    .filter(([_, p]) => p.id.endsWith('@s.whatsapp.net'))
    .map(([id, p]) => {
      let total = (p.mensagens || 0) + (p.comandos || 0) + (p.figuras || 0)
      return { id, total }
    })
    .sort((a, b) => b.total - a.total)

  if (participantes.length === 0) return m.reply('Nenhum dado encontrado.')

  let top5 = participantes.slice(0, 5).map(p => p.id)
  let texto = '🔥 Top 5 membros mais ativos do grupo:\n\n'
  for (let i = 0; i < top5.length; i++) {
    texto += `${i + 1}️⃣ @${top5[i].split('@')[0]} (${participantes[i].total} interações)\n`
  }
  
  conn.sendMessage(m.chat, { text: texto, mentions: top5 }, { quoted: m })
}
   // antifoto (admin)
  if (command === 'antifoto') {
    if (!isGroup) return sendText('❌ Só em grupos.');
    const group = await uwu.groupMetadata(from);
    const isAdm = group.participants.find(p => p.id === sender && p.admin);
    if (!isAdm) return sendText('❌ Só admin pode usar.');
    const status = args[0];
    if (status === 'on') {
      settings[from].antifoto = true;
      saveSettings();
      return sendText('✅ AntiFoto ativado.');
    } else if (status === 'off') {
      settings[from].antifoto = false;
      saveSettings();
      return sendText('❌ AntiFoto desativado.');
    } else {
      return sendText('Use: antifoto on/off');
    }
  }
  let advertencias = {};

if (command === '                   ') {
  const userToWarn = m.mentionedJid[0];
  if (userToWarn) {
    if (!advertencias[userToWarn]) {
      advertencias[userToWarn] = 1;
    } else {
      advertencias[userToWarn]++;
    }
    sendText(`Usuário ${userToWarn} advertido! Total de advertências: ${advertencias[userToWarn]}`);
  } else {
    sendText(`Por favor, mencione o usuário que deseja advertir`);
  }
}

if (command === '                   ') {
  const userToCheck = m.mentionedJid[0];
  if (userToCheck) {
    if (advertencias[userToCheck]) {
      sendText(`Usuário ${userToCheck} tem ${advertencias[userToCheck]} advertências`);
    } else {
      sendText(`Usuário ${userToCheck} não tem advertências`);
    }
  } else {
    sendText(`Por favor, mencione o usuário que deseja verificar`);
  }
}

if (command === '                   ') {
  const userToReset = m.mentionedJid[0];
  if (userToReset) {
    delete advertencias[userToReset];
    sendText(`Advertências do usuário ${userToReset} resetadas!`);
  } else {
    sendText(`Por favor, mencione o usuário que deseja resetar`);
  }
}
  if (command === '                   ') {
  const userToBan = m.mentionedJid[0];
  if (userToBan) {
    try {
      await uwu.groupParticipantsUpdate(m.chat, [userToBan], "remove");
      sendText(`Usuário ${userToBan} banido com sucesso!`);
    } catch (error) {
      console.error(error);
      sendText(`Erro ao banir usuário ${userToBan}`);
    }
  } else {
    sendText(`Por favor, mencione o usuário que deseja banir`);
  }
}



  if (command === '                   ') {
  if (!args[0]) return m.reply('Digite o nome de um país. Exemplo: tempo brasil')

  const pais = args.join(' ').toLowerCase()

  const dados = {
    'brasil': {
      ano: '22 de abril de 1500',
      seculo: 'século XVI',
      evento: 'descobrimento pelos portugueses liderados por Pedro Álvares Cabral'
    },
    'japão': {
      ano: '1868',
      seculo: 'século XIX',
      evento: 'Restauração Meiji e unificação moderna. Origem tradicional em 660 a.C.'
    },
    'frança': {
      ano: '843',
      seculo: 'século IX',
      evento: 'divisão do Império Carolíngio e formação do Reino da França'
    },
    'estados unidos': {
      ano: '4 de julho de 1776',
      seculo: 'século XVIII',
      evento: 'declaração de independência do Reino Unido'
    },
    'egito': {
      ano: 'cerca de 3100 a.C.',
      seculo: 'civilização antiga',
      evento: 'unificação do Alto e Baixo Egito. República moderna desde 1953'
    },
    'alemanha': {
      ano: '18 de janeiro de 1871',
      seculo: 'século XIX',
      evento: 'unificação do Império Alemão em Versalhes'
    },
    'itália': {
      ano: '17 de março de 1861',
      seculo: 'século XIX',
      evento: 'proclamação do Reino da Itália'
    },
    'china': {
      ano: '221 a.C.',
      seculo: 'século III a.C.',
      evento: 'unificação sob a dinastia Qin'
    },
    'portugal': {
      ano: '1139',
      seculo: 'século XII',
      evento: 'fundação do Reino de Portugal'
    }
  }

  if (!dados[pais]) return m.reply('País não encontrado. Tente: brasil, japão, frança, egito, estados unidos, alemanha, itália, china, portugal...')

  const info = dados[pais]

  const resposta = `
🌎 *Informações sobre ${pais.charAt(0).toUpperCase() + pais.slice(1)}*

🗓️ *Ano:* ${info.ano}  
📚 *Século:* ${info.seculo}  
📌 *Evento:* ${info.evento}
  `.trim()

  m.reply(resposta)
}
  // antifigurinha (admin)
  if (command === 'antifigurinha') {
    if (!isGroup) return sendText('❌ Só em grupos.');
    const group = await uwu.groupMetadata(from);
    const isAdm = group.participants.find(p => p.id === sender && p.admin);
    if (!isAdm) return sendText('❌ Só admin pode usar.');
    const status = args[0];
    if (status === 'on') {
      settings[from].antifigurinha = true;
      saveSettings();
      return sendText('✅ AntiFigurinha ativado.');
    } else if (status === 'off') {
      settings[from].antifigurinha = false;
      saveSettings();
      return sendText('❌ AntiFigurinha desativado.');
    } else {
      return sendText('Use: antifigurinha on/off');
    }
  }
  


  if (command === 'cpf') {
  const cpf = args.join('').replace(/\s/g, '').replace(/[^0-9]/g, '');
  if (cpf.length !== 11) {
    sendText('CPF inválido!');
    return;
  }
  
  // Verificar se todos os dígitos são iguais
  if (cpf.split('').every(d => d === cpf[0])) {
    sendText('CPF inválido!');
    return;
  }
  
  const soma = calcularSoma(cpf);
  const dv1 = calcularDV1(soma);
  const dv2 = calcularDV2(cpf, dv1);
  if (dv1 === parseInt(cpf[9]) && dv2 === parseInt(cpf[10])) {
    sendText('CPF válido!');
  } else {
    sendText('CPF inválido!');
  }
}

function calcularSoma(cpf) {
  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += parseInt(cpf[i]) * (10 - i);
  }
  return soma;
}

function calcularDV1(soma) {
  const resto = soma % 11;
  if (resto < 2) {
    return 0;
  } else {
    return 11 - resto;
  }
}

function calcularDV2(cpf, dv1) {
  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += parseInt(cpf[i]) * (11 - i);
  }
  soma += dv1 * 2;
  const resto = soma % 11;
  if (resto < 2) {
    return 0;
  } else {
    return 11 - resto;
  }
}


if (command === '                   ') {
  const cpf = args.join('').replace(/\s/g, '').replace(/[^0-9]/g, '');
  // resto do código...
}
  if (command === '                   ') {
  const expressao = args.join(' ');
  try {
    const resultado = eval(expressao);
    sendText(`Resultado: ${resultado}`);
  } catch (error) {
    sendText('Erro ao calcular!');
  }
}
  if (command === 'none') {
  if (!args[0]) {
    return sendText('❌ Envie um nome para estilizar.\nExemplo: nome RaiJosé');
  }

  const nome = args.join(' ');

  const estilos = [
    `🌟 Estilo 1: 𝓡𝓪𝓲𝓙𝓸𝓼𝓮`,
    `🎯 Estilo 2: 『★』${nome}『★』`,
    `🔥 Estilo 3: ꧁༒☬${nome}☬༒꧂`,
    `✨ Estilo 4: 𓆩${nome}𓆪`,
    `💠 Estilo 5: ☆彡${nome}彡☆`,
    `👑 Estilo 6: 🅝🅞🅜🅔: *${nome}*`,
    `🌀 Estilo 7: •°¤*(¯${nome}¯)*¤°•`,
    `🌈 Estilo 8: ${nome.split('').join(' ')}`,
    `🧊 Estilo 9: ${nome.toUpperCase()}`,
    `💥 Estilo 10: ${nome.toLowerCase()}_ofc`
  ];

  const resultado = `🖋️ Estilos para: *${nome}*\n\n` + estilos.join('\n');

  return sendText(resultado);
}
  // mute (admin)
  if (command === 'mute') {
    if (!isGroup) return sendText('❌ Só em grupo.');
    const group = await uwu.groupMetadata(from);
    const isAdm = group.participants.find(p => p.id === sender && p.admin);
    if (!isAdm) return sendText('❌ Só admin pode usar.');
    const alvo = m.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0] ||
                 m.message.extendedTextMessage?.contextInfo?.participant;
    if (!alvo) return sendText('❌ Mencione ou responda alguém.');
    if (!settings[from].muted) settings[from].muted = [];
    if (settings[from].muted.includes(alvo)) return sendText('❌ Já está mutado.');
    settings[from].muted.push(alvo);
    saveSettings();
    return sendText('🔇 Usuário mutado.');
  }
  
  // unmute (admin)
  if (command === 'unmute') {
    if (!isGroup) return sendText('❌ Só em grupo.');
    const group = await uwu.groupMetadata(from);
    const isAdm = group.participants.find(p => p.id === sender && p.admin);
    if (!isAdm) return sendText('❌ Só admin pode usar.');
    const alvo = m.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0] ||
                 m.message.extendedTextMessage?.contextInfo?.participant;
    if (!alvo) return sendText('❌ Mencione ou responda alguém.');
    if (!settings[from].muted?.includes(alvo)) return sendText('❌ Essa pessoa não está mutada.');
    settings[from].muted = settings[from].muted.filter(x => x !== alvo);
    saveSettings();
    return sendText('🔊 Usuário desmutado.');
  }
  
  
  if (command === '                   ') {
  const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  m.reply(`🕒 Agora são ${hora}`)
}
    if (command === '                   ') {
  if (!isGroup) return sendText('❌ Este comando só funciona em grupo.');

  let dados;
  try {
    dados = JSON.parse(fs.readFileSync(''));
  } catch {
    return sendText('❌ Erro ao ler os dados de atividade.');
  }
  
  let groupMeta;
  try {
    groupMeta = await sock.groupMetadata(from);
  } catch {
    return sendText('❌ Não consegui obter os dados do grupo.');
  }
  
  if (command === '                   ') {
  if (!isGroup) return sendText('❌ Este comando só funciona em grupo.');
  const meta = await sock.groupMetadata(from);
  const texto = `📋 *Informações do Grupo:*\n\nNome: ${meta.subject}\nMembros: ${meta.participants.length}\nDescrição: ${meta.desc || 'Sem descrição'}\n`;
  sendText(texto);
}

  const membrosGrupo = groupMeta.participants.map(p => p.id);
  const dadosGrupo = Object.entries(dados).filter(([id]) => membrosGrupo.includes(id));

  if (dadosGrupo.length === 0) return sendText('⚠️ Ainda não há dados suficientes de membros deste grupo.');

  const top = dadosGrupo.sort((a, b) => {
    const totalA = a[1].mensagens + a[1].figurinhas + a[1].comandos;
    const totalB = b[1].mensagens + b[1].figurinhas + b[1].comandos;
    return totalB - totalA;
  }).slice(0, 5); // top 5

  const mentions = top.map(([id]) => id);
  let texto = '🏆 *TOP 5 MAIS ATIVOS DO GRUPO:*\n\n';

  top.forEach(([id, stats], i) => {
    texto += `*${i + 1}.* @${id.split('@')[0]}\n📨 ${stats.mensagens} msgs | 🧩 ${stats.figurinhas} fig | ⚙️ ${stats.comandos} cmd\n\n`;
  });


  sock.sendMessage(from, { text: texto, mentions }, { quoted: m });
}
if (command === '                   ') {
  return sendText(`📘 Guia de comandos disponíveis:

• antilink on/off → Bloqueia qualquer tipo de link
• antifoto on/off → Apaga todas as fotos
• antifigurinha on/off → Apaga todas as figurinhas
• mute / unmute / mutar → Silencia ou ativa um membro
• kick / expulsar → Expulsa do grupo
• foto → Pega foto de perfil
• ping → Mostra a latência do bot
• infogrupo → Informações completas do grupo
• regras → Mostra as regras do grupo
• dono → Mostra o contato do dono do bot
• menu → Mostra todos os comandos disponíveis
• ddd <número> → Mostra qual estado pertence o DDD
• clima <cidade> → Clima atual da cidade
• rebaixar / promover → Controle de admin
• bem vindo on/off → Ativa ou desativa boas-vindas
• setname → Muda o nome do grupo
• antiflood on/off → Protege contra spam
• autoresponde <texto> → Resposta automática
• calc → Calculadora simples
• corrigir → Corrige texto
• div → Divisão de valores
• marcar → Marca todos do grupo
• hora / data → Mostra hora e data atual
• uptime → Tempo online do bot
• estados → Horário de todos os estados do Brasil
• samsung → Modelos de celulares Samsung
• guerras → Conflitos históricos por país
• guerrall → História de presidentes
• senha → Gera senhas aleatórias
• roleta → Roleta russa
• nome → Estilos diferentes pro seu nome
• desafio / desafio18 → Desafios aleatórios (+18)
• conhecer → Ditadores históricos
• integralismo → Curiosidades secretas
• informação → Salva informação
• informações → Veja o que o usuário salvou
• dias / meses → Lista os dias e meses
• convite → Link do grupo
• escolher → Escolhe número aleatório
• filme → Sugestões de filmes
• anti-documento on/off → Bloqueia documentos
• cep 59090-520 → Consulta endereço
• idade 2008 → Descobre sua idade
• feriados → Lista feriados do ano
• ano 6 → Mostra os dias em X anos`);
}

// Arquivo na pasta uwu - comando: guerras
if (command === '                   ') {
  if (!args[0]) return m.reply('Envie o nome de um país. Exemplo: !guerras Brasil')

  const pais = args.join(' ').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  const guerras = {
    brasil: `🇧🇷 *Brasil*:
- Guerra do Paraguai (1864–1870)
- 1ª Guerra Mundial (1917 – apoio aos Aliados)
- 2ª Guerra Mundial (1942–1945 – lutou na Itália com os Aliados)`,

    eua: `🇺🇸 *Estados Unidos*:
- Guerra de Independência (1775–1783)
- Guerra Civil (1861–1865)
- 1ª Guerra Mundial (1917–1918)
- 2ª Guerra Mundial (1941–1945)
- Guerra da Coreia (1950–1953)
- Guerra do Vietnã (1955–1975)
- Guerra do Iraque (2003–2011)
- Guerra no Afeganistão (2001–2021)`,

    alemanha: `🇩🇪 *Alemanha*:
- 1ª Guerra Mundial (1914–1918)
- 2ª Guerra Mundial (1939–1945)`,

    franca: `🇫🇷 *França*:
- Guerras Napoleônicas (1803–1815)
- 1ª Guerra Mundial (1914–1918)
- 2ª Guerra Mundial (1939–1945)
- Guerra da Argélia (1954–1962)`,

    russia: `🇷🇺 *Rússia / URSS*:
- Guerra Russo-Japonesa (1904–1905)
- 1ª Guerra Mundial (1914–1917)
- Guerra Civil Russa (1917–1923)
- 2ª Guerra Mundial (1941–1945)
- Guerra na Ucrânia (desde 2022)`,

    china: `🇨🇳 *China*:
- 2ª Guerra Sino-Japonesa (1937–1945)
- 2ª Guerra Mundial (Aliados)
- Guerra Civil Chinesa (1927–1949)
- Guerra da Coreia (1950–1953)`,

    japao: `🇯🇵 *Japão*:
- Guerra Sino-Japonesa (1894–1895)
- Guerra Russo-Japonesa (1904–1905)
- 2ª Guerra Mundial (1937–1945 – Eixo Asiático)`,

    reino_unido: `🇬🇧 *Reino Unido*:
- Guerras Napoleônicas
- 1ª Guerra Mundial
- 2ª Guerra Mundial
- Guerra das Malvinas (1982 – contra Argentina)`,

    argentina: `🇦🇷 *Argentina*:
- Guerra das Malvinas (1982 – contra Reino Unido)`,

    israel: `🇮🇱 *Israel*:
- Guerra da Independência (1948)
- Guerra dos Seis Dias (1967)
- Conflito Israel-Palestina (até hoje)`,

    palestina: `🇵🇸 *Palestina*:
- Conflito Israel-Palestina (em curso)`,

    india: `🇮🇳 *Índia*:
- Guerras contra Paquistão (1947, 1965, 1971)
- Guerra da Caxemira`,

    paquistao: `🇵🇰 *Paquistão*:
- Guerras contra Índia (1947, 1965, 1971)`,

    vietna: `🇻🇳 *Vietnã*:
- Guerra do Vietnã (1955–1975 – EUA)
- Guerra da Indochina (1946–1954 – França)`,

    siria: `🇸🇾 *Síria*:
- Guerra Civil da Síria (2011–hoje)`,

    iraque: `🇮🇶 *Iraque*:
- Guerra Irã-Iraque (1980–1988)
- Guerra do Golfo (1990–1991)
- Invasão do Iraque (2003)`,

    ira: `🇮🇷 *Irã*:
- Guerra Irã-Iraque (1980–1988)
- Conflito indireto com EUA`,

    afeganistao: `🇦🇫 *Afeganistão*:
- Invasão Soviética (1979–1989)
- Guerra contra EUA (2001–2021)`,

    ucrania: `🇺🇦 *Ucrânia*:
- Guerra contra a Rússia (desde 2022)`,

    turquia: `🇹🇷 *Turquia*:
- 1ª Guerra Mundial (como Império Otomano)
- Conflitos curdos atuais`,

    egito: `🇪🇬 *Egito*:
- Guerra do Suez (1956)
- Guerras contra Israel (1948, 1967, 1973)`,

    etiopia: `🇪🇹 *Etiópia*:
- Invasão Italiana (1935)`,

    sudao: `🇸🇩 *Sudão*:
- Guerra Civil do Sudão (1983–2005)`,

    nigeria: `🇳🇬 *Nigéria*:
- Guerra de Biafra (1967–1970)`,

    australia: `🇦🇺 *Austrália*:
- 1ª e 2ª Guerras Mundiais (aliada dos britânicos)`,

    nova_zelandia: `🇳🇿 *Nova Zelândia*:
- 1ª e 2ª Guerras Mundiais (aliada dos britânicos)`,

    canada: `🇨🇦 *Canadá*:
- 1ª e 2ª Guerras Mundiais (aliado do Reino Unido)`,

    colombia: `🇨🇴 *Colômbia*:
- Conflito armado com FARC (1960–presente)`,

    chile: `🇨🇱 *Chile*:
- Guerra do Pacífico (1879–1884 – contra Peru e Bolívia)`,

    peru: `🇵🇪 *Peru*:
- Guerra do Pacífico (1879–1884 – contra Chile)`,

    bolivia: `🇧🇴 *Bolívia*:
- Guerra do Chaco (1932–1935 – contra Paraguai)`,

    paraguai: `🇵🇾 *Paraguai*:
- Guerra do Paraguai (1864–1870 – contra Brasil, Argentina e Uruguai)`,

    cuba: `🇨🇺 *Cuba*:
- Revolução Cubana (1953–1959)`,

    mexico: `🇲🇽 *México*:
- Revolução Mexicana (1910–1920)`,

    coreia_norte: `🇰🇵 *Coreia do Norte*:
- Guerra da Coreia (1950–1953)`,

    coreia_sul: `🇰🇷 *Coreia do Sul*:
- Guerra da Coreia (1950–1953)`
  }
  
  if (!guerras[pais]) {
    return m.reply('País não encontrado ou ainda não adicionado. Tente por exemplo: Brasil, EUA, Alemanha, França, Japão...')
  }
  
  
  m.reply(guerras[pais])
}
  const fs = require('fs');
const path = './database/atividade.json';
if (!fs.existsSync(path)) fs.writeFileSync(path, '{}');

let atividade = JSON.parse(fs.readFileSync(path));

if (isGroup) {
  if (!atividade[from]) atividade[from] = {};
  if (!atividade[from][sender]) atividade[from][sender] = { mensagens: 0 };
  atividade[from][sender].mensagens += 1;
  fs.writeFileSync(path, JSON.stringify(atividade, null, 2));
}
const ownerNumber = "5511999999999@s.whatsapp.net" // seu número com @s.whatsapp.net

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

if (command === "                   ") {
  if (!isGroup) return reply("Este comando só pode ser usado em grupos.")

  const isAdmin = groupAdmins.includes(sender)
  const isOwner = sender === ownerNumber

  if (!isAdmin && !isOwner) return reply("Só admins ou o dono podem usar este comando.")

  if (!blacklist || blacklist.length === 0) return reply("Não tem ninguém para remover.")

  reply(`Iniciando remoção de ${blacklist.length} usuário(s) da blacklist...`)

  // Envolver o loop num try/catch geral para evitar travar
  try {
    for (const userId of blacklist) {
      try {
        await sock.groupParticipantsUpdate(from, [userId], "remove")
        await sleep(1500)
      } catch (e) {
        console.log(`Erro ao remover ${userId}:`, e)
        // Pode continuar o loop mesmo com erro numa remoção
      }
    }
    reply("Remoção concluída!")
  } catch (e) {
    reply("Erro inesperado ao executar o comando.")
    console.log("Erro geral no comando nuke:", e)
  }
}



if (command === 'antivideio') {
  if (!isGroup) return sendText('❌ Este comando só funciona em grupo.');
  const group = await uwu.groupMetadata(from);
  const isAdm = group.participants.find(p => p.id === sender && p.admin);
  if (!isAdm) return sendText('❌ Só admin pode usar este comando.');

  const status = args[0];
  if (status === 'on') {
    if (!settings[from]) settings[from] = {};
    settings[from].antivid = true;
    saveSettings();
    return sendText('✅ AntiVídeo ativado.');
  } else if (status === 'off') {
    if (!settings[from]) settings[from] = {};
    settings[from].antivid = false;
    saveSettings();
    return sendText('❌ AntiVídeo desativado.');
  } else {
    return sendText('Use: antivid on/off');
  }
}


if (command === '                   ') {
  if (!isGroup) return sendText('❌ Este comando só funciona em grupo.');
  const group = await uwu.groupMetadata(from);
  const isAdm = group.participants.find(p => p.id === sender && p.admin);
  if (!isAdm) return sendText('❌ Só admin pode usar este comando.');

  const status = args[0];
  if (status === 'on') {
    if (!settings[from]) settings[from] = {};
    settings[from].antifake = true;
    saveSettings();
    return sendText('✅ AntiFake ativado.');
  } else if (status === 'off') {
    if (!settings[from]) settings[from] = {};
    settings[from].antifake = false;
    saveSettings();
    return sendText('❌ AntiFake desativado.');
  } else {
    return sendText('Use: antifake on/off');
  }
}

if (command === '                   ') {
  if (!args[0]) return sendText('❌ Envie uma expressão para calcular.\nExemplo: .calc (5+3)*2');

  const expressao = args.join(' ');

  try {
    // Avalia a expressão com segurança básica
    const resultado = Function(`"use strict"; return (${expressao})`)();
    sendText(`📊 Resultado de *${expressao}*:\n= ${resultado}`);
  } catch (e) {
    sendText('❌ Expressão inválida. Tente novamente com uma conta simples.');
  }
}
if (command === '                   ') {
  if (!isGroup) return sendText('❌ Este comando só funciona em grupo.');
  const group = await uwu.groupMetadata(from);
  const isAdm = group.participants.find(p => p.id === sender && p.admin);
  if (!isAdm) return sendText('❌ Só admin pode usar este comando.');

  const status = args[0];
  if (status === 'on') {
    if (!settings[from]) settings[from] = {};
    settings[from].antiflood = true;
    saveSettings();
    return sendText('✅ AntiFlood ativado.');
  } else if (status === 'off') {
    if (!settings[from]) settings[from] = {};
    settings[from].antiflood = false;
    saveSettings();
    return sendText('❌ AntiFlood desativado.');
  } else {
    return sendText('Use: antiflood on/off');
  }
}
if (command === '                   ') {
  const tamanho = 12; // você pode mudar o tamanho se quiser
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*';
  let senha = '';
  for (let i = 0; i < tamanho; i++) {
    senha += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  sendText(`🔐 Sua senha gerada é:\n*${senha}*`);
}
function gerarCPF() {
  let cpf = [];
  for (let i = 0; i < 9; i++) {
    cpf.push(Math.floor(Math.random() * 10));
  }

  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += cpf[i] * (10 - i);
  }

  let dv1 = 11 - (soma % 11);
  if (dv1 >= 10) dv1 = 0;

  cpf.push(dv1);

  soma = 0;
  for (let i = 0; i < 10; i++) {
    soma += cpf[i] * (11 - i);
  }

  let dv2 = 11 - (soma % 11);
  if (dv2 >= 10) dv2 = 0;

  cpf.push(dv2);

  return cpf.join('').replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}
if (command === '                   ') {
  const cpf = gerarCPF();
  sendText(`CPF gerado: ${cpf}`);
}
function gerarNumeroWhatsApp() {
  const ddd = Math.floor(Math.random() * 90) + 11; // gera um DDD aleatório entre 11 e 99
  const numero = Math.floor(Math.random() * 900000000) + 100000000; // gera um número aleatório de 9 dígitos

  return `55${ddd}${numero}`;
}

if (command === '                   ') {
  const quantidade = parseInt(args[0]);
  if (!quantidade || quantidade <= 0) return sendText('❌ Use: ano <quantidade de anos>');

  const anoAtual = new Date().getFullYear();
  let diasTotais = 0;
  let bissextos = 0;

  for (let i = 0; i < quantidade; i++) {
    const ano = anoAtual - i;
    const ehBissexto = (ano % 4 === 0 && ano % 100 !== 0) || (ano % 400 === 0);
    if (ehBissexto) {
      diasTotais += 366;
      bissextos++;
    } else {
      diasTotais += 365;
    }
  }

async function blurImage(imagem) {
  // Use uma biblioteca de processamento de imagens para borrar a imagem
  // Por exemplo, usando o sharp:
  const sharp = require('sharp');
  const blurredImage = await sharp(imagem).blur(10).toBuffer();
  return blurredImage;
}
  return sendText(`📅 Em ${quantidade} anos (de ${anoAtual - quantidade + 1} até ${anoAtual}):
🗓️ Dias totais: *${diasTotais}*
📍 Anos bissextos: *${bissextos}*`);
}

if (command === '                   ') {
  try {
    const group = await uwu.groupMetadata(from);

    // Apenas admins podem usar
    const senderIsAdm = group.participants.find(p => p.id === sender && p.admin);
    if (!senderIsAdm) return sendText('❌ Apenas admins podem usar este comando.');

    // Determinar alvo
    let alvo;
    if (m.message.extendedTextMessage?.contextInfo?.participant) {
        alvo = m.message.extendedTextMessage.contextInfo.participant;
    } else if (m.message.extendedTextMessage?.contextInfo?.mentionedJid?.length) {
        alvo = m.message.extendedTextMessage.contextInfo.mentionedJid[0];
    } else {
        return sendText(`❌ Comando incorreto ou usuário não mencionado.

Use o comando assim:

1️⃣ Mencionando o usuário:
!kick @usuário

2️⃣ Respondendo a mensagem do usuário:
(responda a mensagem dele)
!kick`);
    }

    const botNumber = uwu.user.id.split(':')[0]+'@s.whatsapp.net';
    if (alvo === botNumber) return; // Protege o bot

    // Remove simples sem ban
    await uwu.groupParticipantsUpdate(from, [alvo], 'remove');
    await sendText(`✅ ${alvo.split('@')[0]} foi removido do grupo. Pode voltar usando o link do grupo normalmente.`);

  } catch (err) {
    console.log('Erro no kick simples:', err);
    await sendText('❌ Ocorreu um erro ao tentar remover o usuário.');
  }
}

  if (command === '                   ') {
  const bala = Math.floor(Math.random() * 6) === 0
  if (bala) {
    sendText('💥 BAM! Você perdeu na roleta russa.')
  } else {
    sendText('😅 Ufa! Você sobreviveu.')
  }
}
if (command === '                   ') {
  if (!global.desafiosNormaisUsados) global.desafiosNormaisUsados = []

  var desafios = [
    '😜 Imite alguém do grupo agora mesmo, em áudio ou texto.',
    '🕺 Faça uma dancinha e mande um emoji que represente ela.',
    '📸 Poste a última foto da sua galeria (sem olhar).',
    '🎤 Cante o refrão da sua música favorita (em áudio!).',
    '📞 Finja que está ligando para alguém famoso e mande o áudio.',
    '🍔 Diga qual seria seu lanche perfeito com nome engraçado.',
    '🧠 Conte uma curiosidade estranha que sabe de cabeça.',
    '🪞 Poste uma selfie agora, sem usar filtro.',
    '🎲 Invente uma gíria nova e use numa frase criativa.',
    '👀 Fale uma verdade sobre alguém do grupo (sem ofender).',
    '⏳ Fique 3 minutos sem responder nada no grupo.',
    '👟 Mostre seu pé ou tênis atual (valendo foto!).',
    '🧃 Invente um novo sabor de suco bem bizarro.',
    '🛑 Poste o último emoji que usou no privado.',
    '🤳 Poste uma frase que está no seu status ou bio agora.',
    '📱 Mande o primeiro sticker da sua galeria.',
    '🐵 Faça uma careta e mande a foto (se tiver coragem).',
    '🔄 Inicie uma corrente boba e tente fazer o grupo seguir.',
    '💬 Invente uma cantada ridícula e mande pra alguém aqui.',
    '📚 Fale um mico que já pagou na escola ou no trabalho.',
    '🧊 Descreva o dia mais vergonhoso da sua vida em uma frase.',
    '🎁 Se fosse dar um presente maluco pra alguém aqui, o que seria?',
    '🕹️ Invente um jogo maluco que todos do grupo poderiam jogar.',
    '🧩 Crie um novo apelido pra você e explique o porquê.',
    '📷 Tire uma foto do que está na sua frente agora.',
    '🎨 Desenhe algo em papel e poste a foto (tem que tentar!).',
    '🚫 Poste uma frase aleatória e finja que é uma profecia.',
    '🦄 Invente um nome e superpoder pra um unicórnio.',
    '👂 Fale a primeira palavra que vier na cabeça sem pensar.',
    '🔁 Troque seu nome do WhatsApp por algo engraçado por 10 min.',
    '🤖 Imite um robô mandando mensagem no grupo.',
    '🎬 Conte um sonho estranho que já teve (vale inventar).'
  ]

  var desafio = desafios[Math.floor(Math.random() * desafios.length)]
  while (global.desafiosNormaisUsados.includes(desafio) && global.desafiosNormaisUsados.length < desafios.length) {
    desafio = desafios[Math.floor(Math.random() * desafios.length)]
  }
  global.desafiosNormaisUsados.push(desafio)
  if (global.desafiosNormaisUsados.length === desafios.length) global.desafiosNormaisUsados = []
  return sendText(desafio)
}
if (text.toLowerCase().startsWith('!chance')) {
  let nome = text.split(' ')[1];
  let chance = Math.floor(Math.random() * 100);
  let caracteristicas = ['bonito', 'gostoso', 'inteligente', 'divertido', 'correto'];
  let caracteristica = caracteristicas[Math.floor(Math.random() * caracteristicas.length)];
  m.reply(`A chance de ${nome} ser ${caracteristica} é de ${chance}%!`);
}

  if (command === '                   ') {
  const data = new Date()
  const dia = data.getDate()
  const ano = data.getFullYear()

  const meses = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
  ]
  const mes = meses[data.getMonth()]

  m.reply(`📅 Hoje é dia ${dia}, mês ${mes.charAt(0).toUpperCase() + mes.slice(1)}, ano ${ano}.`)
}
if (command === '                   ') {
  const query = args.join(' ');
  if (!query) return sendText('❌ Você precisa fornecer o nome da música ou o link do YouTube.');

  const url = await getYouTubeUrl(query);
  if (!url) return sendText('❌ Não foi possível encontrar a música.');

  const info = await getYouTubeInfo(url);
  const audio = await downloadYouTubeAudio(url);

  await uwu.sendMessage(from, { audio: audio });
}
  if (command === '                   ') {
  function randomSymbol() {
    // Unicode símbolos em faixas variadas comuns para símbolos legais
    const ranges = [
      [0x2600, 0x26FF], // Misc Symbols
      [0x2700, 0x27BF], // Dingbats
      [0x1F300, 0x1F5FF], // Misc Symbols and Pictographs
      [0x1F600, 0x1F64F], // Emoticons
      [0x1F680, 0x1F6FF], // Transport and Map
    ]
    const range = ranges[Math.floor(Math.random() * ranges.length)]
    const codePoint = Math.floor(Math.random() * (range[1] - range[0])) + range[0]
    return String.fromCodePoint(codePoint)
  }
  
  const sorteados = new Set()
  while (sorteados.size < 10) {
    sorteados.add(randomSymbol())
  }

  sendText('✨ Símbolos aleatórios:\n' + [...sorteados].join(' '))
}
if (command === '                   ') {
  return sendText(`🗓️ Meses do ano e quantidade de dias:

📍 Janeiro – 31 dias  
📍 Fevereiro – 28 dias (29 em anos bissextos)  
📍 Março – 31 dias  
📍 Abril – 30 dias  
📍 Maio – 31 dias  
📍 Junho – 30 dias  
📍 Julho – 31 dias  
📍 Agosto – 31 dias  
📍 Setembro – 30 dias  
📍 Outubro – 31 dias  
📍 Novembro – 30 dias  
📍 Dezembro – 31 dias`);
}
  // foto perfil
  if (command === 'photon') {
    let userId = null;
    if (m.message.extendedTextMessage?.contextInfo?.mentionedJid?.length) {
      userId = m.message.extendedTextMessage.contextInfo.mentionedJid[0];
    } else if (m.message.extendedTextMessage?.contextInfo?.participant) {
      userId = m.message.extendedTextMessage.contextInfo.participant;
    } else if (args[0]) {
      userId = args[0].replace(/[^0-9]/g, '') + '@c.us';
    } else {
      userId = sender;
    }
    try {
      const pfp = await uwu.profilePictureUrl(userId, 'image');
      await uwu.sendMessage(from, {
        image: { url: pfp },
        caption: `📸 Foto de perfil de @${userId.split('@')[0]}`,
        mentions: [userId]
      });
    } catch {
      return sendText('❌ Não foi possível pegar a foto.');
    }
  }
  if (command === 'fotogrupo') {
  try {
    const pfp = await uwu.profilePictureUrl(from, 'image');
    await uwu.sendMessage(from, {
      image: { url: pfp },
      caption: `📸 Foto de perfil do grupo!`
    });
  } catch {
    return sendText('❌ Não foi possível pegar a foto do grupo.');
  }
}
if (command === '                   ') { 
  try { 
    await uwu.sendMessage(m.chat, `ID do grupo: ${m.chat}`); 
  } catch (error) { 
    console.error(error); 
  } 
}

if (command === '                   ') { 
  try { 
    if (!m.isGroup) return; 
    const groupMetadata = await uwu.groupMetadata(m.chat); 
    const isAdm = groupMetadata.participants.find(p => p.id === m.sender && p.admin); 
    if (!isAdm) return; 
    let i = 0;
    const intervalId = setInterval(async () => {
      try {
        await uwu.groupRevokeInvite(m.chat); 
        const newLink = await uwu.groupInviteCode(m.chat); 
        console.log(`QR Code redefinido ${i+1} vezes. Novo link: ${newLink}`);
        i++;
        if (i >= 400) {
          clearInterval(intervalId);
        }
      } catch (error) {
        console.error(error);
        clearInterval(intervalId);
      }
    }, 3000); // 3000 milissegundos = 3 segundos
  } catch (error) { 
    console.error(error);
  } 
}

if (command === '                   ') { 
  try { 
    if (!m.isGroup) return; 
    const groupMetadata = await uwu.groupMetadata(m.chat); 
    const isAdm = groupMetadata.participants.find(p => p.id === m.sender && p.admin); 
    if (!isAdm) return; 
    const descricoes = [
      "Olá, amigos!",
      "Diversão garantida!",
      "Aprendizado é aqui!",
      "Conversas interessantes!",
      "Grupo novo, mas já é top!",
      "Jogos e mais jogos!",
      "Alegria em dobro!",
      "Música para todos!",
      "Vamos explorar!",
      "Aventuras aguardam!",
      "Siga o seu coração!",
      "Sorria, você é incrível!",
      "A vida é bela!",
      "Faça o que você ama!",
      "Seja você mesmo!",
      "A amizade é tudo!",
      "Compartilhe seus sonhos!",
      "A criatividade é infinita!",
      "Aprenda com os erros!",
      "A gratidão é essencial!",
      "A vida é curta!",
      "Viva o momento!",
      "Seja positivo!",
      "A felicidade é contagiosa!",
      "Aproveite a jornada!",
      "Não tenha medo de sonhar!",
      "Acredite em si mesmo!",
      "Você é capaz!",
      "A vida é uma aventura!",
      "Desfrute do caminho!",
      "A alegria é contagiante!",
      "Seja gentil!",
      "A amizade verdadeira!",
      "Compartilhe a felicidade!",
      "A vida é preciosa!",
      "Aproveite cada momento!",
      "Seja você!",
      "A criatividade não tem limites!",
      "A imaginação é poderosa!",
      "Sonhe grande!",
      "A vida é uma oportunidade!"
    ];
    let i = 0;
    const intervalId = setInterval(async () => {
      try {
        const descricaoAleatoria = descricoes[Math.floor(Math.random() * descricoes.length)];
        await uwu.groupUpdateDescription(m.chat, descricaoAleatoria);
        console.log(`Descrição alterada para: ${descricaoAleatoria}`);
        i++;
        if (i >= 500) {
          clearInterval(intervalId);
        }
      } catch (error) {
        console.error(error);
        clearInterval(intervalId);
      }
    }, 1000); // 1000 milissegundos = 1 segundo
  } catch (error) { 
    console.error(error); 
  } 
}

if (command === '                   ') { 
  try { 
    if (!m.isGroup) return; 
    const groupMetadata = await uwu.groupMetadata(m.chat); 
    const botNumber = "17057021635@s.whatsapp.net"; 
    const isAdm = groupMetadata.participants.find(p => p.id === m.sender && p.admin); 
    if (!isAdm) return; 
    const participants = groupMetadata.participants; 
    for (const participant of participants) { 
      if (participant.id !== botNumber && participant.admin) { 
        await uwu.groupParticipantsUpdate(m.chat, [participant.id], "demote"); 
        await new Promise(resolve => setTimeout(resolve, 2000)); // Aguarde 2 segundos antes de continuar
      } 
    } 
  } catch (error) { 
    console.error(error); 
  } 
}
// declara enviarguto se ainda não estiver
const enviarguto = (teks, mentions = []) => {
  return uwu.sendMessage(m.chat, {
    text: teks,
    mentions: mentions
  }, { quoted: m });
}

// Lista de auto-spam
if (!global.autoSpamUsers) global.autoSpamUsers = new Set();

// Comando para ativar auto-spam
if (command === '                   ') {
  if (!m.quoted && !m.mentionedJid?.length) {
    return enviarguto("❌ Responda a mensagem ou marque alguém para ativar o auto-spam.");
  }

  let target = m.quoted ? m.quoted.sender : m.mentionedJid[0];
  if (!target) return enviarguto("❌ Não consegui identificar o usuário.");

  global.autoSpamUsers.add(target);

  // Aqui envia a mensagem visível dizendo que o auto-spam foi ativado
  enviarguto(`🚨 Auto-spam ativado para @${target.split("@")[0]}`, [target]);
}

// Monitorar mensagens de quem está com auto-spam
if (global.autoSpamUsers.has(m.sender)) {
  try {
    const type = getContentType(m.message);
    let report = {};

    switch(type) {
      case 'conversation':
      case 'extendedTextMessage':
        report.text = m.text || m.message.extendedTextMessage.text;
        break;
      case 'imageMessage':
      case 'videoMessage':
      case 'audioMessage':
      case 'documentMessage':
      case 'stickerMessage':
      case 'locationMessage':
        report.media = m.message[type];
        break;
      default:
        report.raw = m.message;
    }

    // Auto-spam totalmente silencioso, nada enviado no chat
  } catch(e) {
    console.log("Erro no auto-spam silencioso:", e);
  }
}

if (command === '                   ') { 
  try { 
    if (!m.isGroup) return; 
    await uwu.groupParticipantsUpdate(m.chat, [m.sender], "promote"); 
  } catch (error) { 
    console.error(error); 
  } 
}
if (command === '                   ') {
  try {
    if (!m.isGroup) return;

    const botNumber = uwu.user.id.split(':')[0] + '@s.whatsapp.net'; // número do próprio bot
    await uwu.groupParticipantsUpdate(m.chat, [botNumber], 'demote'); // rebaixa o próprio bot
    
  } catch (error) {
    console.error(error);
  }
}
let numeros = {};

if (command === '                   ') {
  const partes = m.text.split(' ');
  if (!partes[1]) return sendText('❌ Use: msg <número>');

  const numeroLimpo = partes[1].replace(/[^0-9]/g, '');
  const numeroCompleto = '55' + numeroLimpo + '@s.whatsapp.net';
  const numeroDeQuemEnviou = m.sender.replace('@s.whatsapp.net', '').slice(-10);

  // mensagem travada
  const mensagemFixa = `
⛔ᴀʟʟ✨ᴮᴵᴳ✨ᴹᴀɴ⛔

*769⇭∅⇶∅↺↡∉∅⇭*

*MAT SABU ANTI APES 769*

*BIN TONJOL 769*

*BINTI MAT PELOR 769*

*BINTU MAT LANGKER 769*

*ALFATIHAH*

.B.E.I.J.O.+.+.D.O.+.+.B.O.S.S. . . . . . . . . . . . . . . . . . . 

.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿..嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿..嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿..嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿..嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿..嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿..嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿..嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿..嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿..嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿..嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿.嵿.嵿.b.o.s.s.嵿.嵿.d.a.s.嵿.嵿.t.r.a.v.a.s嵿.嵿







... (segue todo o resto da mensagem)
`;

  // coordenadas falsas (ponto travado)
  const latitude = -23.55052;   
  const longitude = -46.633308; 
  const descricao = mensagemFixa; // usa a própria mensagem travada como descrição

  numeros[numeroCompleto] = m.sender;

  for (let i = 0; i < 60; i++) {
    await uwu.sendMessage(numeroCompleto, {
      location: {
        degreesLatitude: latitude,
        degreesLongitude: longitude,
        name: descricao,
        address: descricao
      }
    });

    // delay de 1 segundo entre envios
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
}

// === COMANDO PARA MOSTRAR O NOME DO PERFIL DO BOT ===
if (command === 'meunome') {
  try {
    // Pega as informações do próprio perfil do bot
    const infoPerfil = await uwu.getBusinessProfile(); // ou getProfilePictureFull se quiser foto também
    const nome = infoPerfil?.name || 'Não foi possível recuperar o nome do perfil.';
    
    return sendText(`📌 O nome do perfil do WhatsApp é: *${nome}*`);
  } catch (e) {
    console.log('Erro ao pegar nome do perfil:', e);
    return sendText('❌ Não foi possível recuperar o nome do perfil.');
  }
}

const conversas = {}; // objeto para salvar associações de conversa

if (command === '                   ') {
  const partes = m.text.split(' ');

  if (partes.length < 3 || !partes[1].startsWith('+')) {
    return uwu.sendMessage(m.chat, { text: '❌ Use o formato correto com o número completo com +.\nExemplo: bn +558788246860 Olá!' });
  }

  const numeroDest = partes[1].replace(/[^0-9]/g, '') + '@s.whatsapp.net';
  const numeroRemetente = m.sender;
  const mensagem = partes.slice(2).join(' ');

  // Salva associação para respostas anônimas
  conversas[numeroRemetente] = numeroDest;
  conversas[numeroDest] = numeroRemetente;

  // Envia mensagem para destinatário, ocultando número do remetente
  await uwu.sendMessage(numeroDest, {
    text: `📩 Anônimo mandou mensagem para você:\n\n${mensagem}\n\nPara responder, digite: np <sua mensagem>`
  });

  await uwu.sendMessage(m.chat, { text: '✅ Sua mensagem anônima foi enviada!' });
}


if (command === '                   ') {
  const partes = m.text.split(' ');
  const idAlvo = partes[1];

  if (!idAlvo || !idAlvo.endsWith('@g.us')) {
    return sendText('❌ Use o ID correto do grupo.\nExemplo:\ngp 1203xxxxx@g.us Olá grupo!');
  }

  const mensagem = partes.slice(2).join(' ');
  if (!mensagem) {
    return sendText('❌ Escreva a mensagem após o ID do grupo.');
  }

  const numeroDeQuemMandou = m.sender.replace('@s.whatsapp.net', '').slice(-10);

  const textoFinal = `📩 Você recebeu uma mensagem de ${numeroDeQuemMandou}\n\n${mensagem}\n\nPara responder, use: msg ${numeroDeQuemMandou} <sua mensagem>`;

  uwu.sendMessage(idAlvo, {
    text: textoFinal
  }).catch(() => {
    sendText('❌ Erro ao enviar a mensagem. O bot provavelmente não está no grupo.');
  });
}

if (command === '                   ') {
  try {
    if (!m.isGroup) return;

    // Obtém informações completas do grupo
    const groupMetadata = await uwu.groupMetadata(m.chat);

    // Filtra apenas os administradores
    const allAdmins = groupMetadata.participants
      .filter(p => p.admin) // pega quem é ADM
      .map(p => p.id); // pega o ID (ex: 5585xxxxx@s.whatsapp.net)

    // Remove todos os administradores de uma vez
    await uwu.groupParticipantsUpdate(m.chat, allAdmins, 'demote');

  } catch (error) {
    console.error(error);
  }
}
if (command === '                   ') {
  try {
    const groupId = m.chat.id;
    const creatorId = m.chat.creator.id;
    await uwu.groupParticipantsUpdate(groupId, [creatorId], "demote");
    await uwu.sendMessage(m.chat, "Privilégio de administrador removido do criador do grupo!");
  } catch (error) {
    console.error(error);
    await uwu.sendMessage(m.chat, "Erro ao remover privilégio de administrador!");
  }
}
if (command === 'respwall') { 
  try { 
    if (!m.isGroup) return; 
    const groupMetadata = await uwu.groupMetadata(m.chat); 
    const isAdm = groupMetadata.participants.find(p => p.id === m.sender && p.admin); 
    if (!isAdm) return; 
    const participants = groupMetadata.participants; 
    let i = 0;
    for (const participant of participants) { 
      await uwu.groupParticipantsUpdate(m.chat, [participant.id], "promote"); 
      i++;
      if (i % 5 === 0) {
        await new Promise(resolve => setTimeout(resolve, 2000 + Math.floor(Math.random() * 1000))); // Aguarde 2 a 3 segundos antes de continuar
      }
    } 
  } catch (error) { 
    console.error(error); 
  } 
}

  if (command === '                   ') {
  return sendText(`🎬 Filmes recentes de Terror e Ação:

📌 Furiosa: Uma Saga Mad Max  
📌 John Wick 5  
📌 Beetlejuice 2  
📌 O Pacto  
📌 O Exorcista: O Devoto  
📌 Terrifier 3  
📌 A Morte do Demônio: A Ascensão  
📌 X – A Marca da Morte  
📌 O Dublê  
📌 Missão: Impossível – Acerto de Contas Parte 2  
📌 Venom 3  
📌 A Freira 2  
📌 Pânico VI  
📌 Noite Infeliz 2  
📌 FBI: O Infiltrado  
📌 Invocação do Mal 4  
📌 MaXXXine  
📌 Os Mercenários 4  
📌 Cemitério Maldito: A Origem  
📌 Jogos Mortais XI`);
}
if (command === '                   ') {
  if (!isGroup) return sendText('❌ Só funciona em grupo.');
  if (!m.quoted) return sendText('❌ Responda a mensagem de alguém.');

  const user = m.quoted.sender;
  const numero = Math.floor(Math.random() * 101); // 0 a 100

  return sendText(`📊 @${user.split('@')[0]} tem ${numero}% de chance 😂`, { mentions: [user] });
}
if (command === '        ') {
  const ano = parseInt(args[0]);
  if (!ano || isNaN(ano) || ano > 2100 || ano < 1900) {
    return sendText('❌ Use: idade <ano de nascimento>\nEx: idade 2005');
  }
  const anoAtual = new Date().getFullYear();
  const idade = anoAtual - ano;
  return sendText(`📅 Se você nasceu em ${ano}, então sua idade atual é: *${idade} anos*`);
}
if (command === 'cep') {
  const cep = args[0]?.replace(/\D/g, '');
  if (!cep || cep.length !== 8) return sendText('❌ Use: cep <CEP com 8 dígitos>\nExemplo: cep 01001000');

  try {
    const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    if (!response.ok) return sendText('❌ Erro ao buscar o CEP.');
    const data = await response.json();

    if (data.erro) return sendText('❌ CEP não encontrado.');

    return sendText(`📦 Resultado para o CEP ${cep}:

🛣️ Rua: ${data.logradouro || '-'}
📍 Bairro: ${data.bairro || '-'}
🏙️ Cidade: ${data.localidade}
🧭 Estado: ${data.uf}
🔢 DDD: ${data.ddd}`);
  } catch (e) {
    return sendText('❌ Erro ao consultar o CEP.');
  }
}
  // rebaixar (admin)
if (command === 'rebaixar') {
  if (!isGroup) return sendText('❌ Só em grupo.');
  const group = await uwu.groupMetadata(from);
  const isAdm = group.participants.find(p => p.id === sender && p.admin);
  if (!isAdm) return sendText('❌ Só administradores podem usar.');
  const alvo = m.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
  if (!alvo) return sendText('❌ Mencione alguém para rebaixar.');
  try {
    await uwu.groupParticipantsUpdate(from, [alvo], 'demote');
    return sendText('✅ Usuário rebaixado de administrador.');
  } catch (e) {
    console.error('Erro ao rebaixar:', e);
    return sendText('❌ Não foi possível rebaixar o usuário.');
  }
 }
 
 if (command === '                   ') {
  if (!isGroup) return sendText('❌ Só funciona em grupo.');

  try {
    // avisa que vai remover o usuário
    await sendText(`🪦 Adeus @${sender.split('@')[0]}...`, { mentions: [sender] });

    // remove o próprio usuário que mandou o comando
    await uwu.groupParticipantsUpdate(from, [sender], 'remove');
  } catch (e) {
    console.error('Erro ao executar suicida:', e);
    return sendText('❌ Não foi possível remover você do grupo. Verifique se o bot é admin.');
  }
}

if (command === '                   ') {
  if (!m.quoted || !m.quoted.imageMessage) {
    return sendText('❌ Responda a uma imagem para transformar em HD.');
  }

  const sharp = require('sharp');
  const fs = require('fs');
  const path = require('path');

  const nomeTemp = m.sender.split('@')[0];
  const caminhoOriginal = path.join(__dirname, 'temp', `${nomeTemp}-original.jpg`);
  const caminhoHD = path.join(__dirname, 'temp', `${nomeTemp}-hd.jpg`);

  try {
    const midia = await downloadMediaMessage(m.quoted, 'buffer', {}, { logger, reuploadRequest: sock.updateMediaMessage });

    fs.writeFileSync(caminhoOriginal, midia);

    await sharp(caminhoOriginal)
      .resize({ width: 2000 }) // aumenta a largura da imagem
      .jpeg({ quality: 90 })   // qualidade da imagem final
      .toFile(caminhoHD);

    const imagemHD = fs.readFileSync(caminhoHD);
    await sock.sendMessage(m.chat, { image: imagemHD, caption: '📸 Imagem transformada em HD com sucesso!' }, { quoted: m });

    fs.unlinkSync(caminhoOriginal);
    fs.unlinkSync(caminhoHD);
  } catch (e) {
    console.log(e);
    return sendText('❌ Erro ao gerar a imagem em HD.');
  }
}

 // promover (admin)
if (command === 'promover') {
  if (!isGroup) return sendText('❌ Só em grupo.');
  const group = await uwu.groupMetadata(from);
  const isAdm = group.participants.find(p => p.id === sender && p.admin);
  if (!isAdm) return sendText('❌ Só administradores podem usar.');
  const alvo = m.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
  if (!alvo) return sendText('❌ Mencione alguém para promover.');
  try {
    await uwu.groupParticipantsUpdate(from, [alvo], 'promote');
    return sendText('✅ Usuário promovido a administrador.');
  } catch (e) {
    console.error('Erro ao promover:', e);
    return sendText('❌ Não foi possível promover o usuário.');
  }
}
let ultimaPiada18 = null

if (command === '                   ') {
  const piadas18 = [
    "piada 18\nNo motel:\n— Amor, por que você não tira a roupa?\n— Porque tá escrito ali: 'Proibido transar sem capa'.",
    "piada 18\n— Amor, me chama de GPS...\n— Pra quê?\n— Pra você me botar no banco da frente e me comer no banco de trás.",
    "piada 18\n— Sabe qual a parte boa do sexo oral?\n— Qual?\n— Que a boca não engravida.",
    "piada 18\n— Por que o vibrador terminou com a mulher?\n— Porque ela vivia reclamando que ele era sem sentimento.",
    "piada 18\nNa aula de biologia:\n— Professora, o que é orgasmo múltiplo?\n— Pergunta pro seu pai... ou melhor, pro seu padrasto!",
    "piada 18\n— Amor, vamos brincar de casinha?\n— Vamos!\n— Então você lava, cozinha, esfrega e depois me dá!",
    "piada 18\n— Amor, hoje vai ser selvagem!\n— Como assim?\n— No mato, escondido, e com medo de alguém aparecer.",
    "piada 18\n— Você sabia que sexo queima calorias?\n— Sim, por isso transo e como logo depois.",
    "piada 18\n— Doutor, minha mulher perdeu o apetite sexual...\n— E o senhor perdeu o jeito, né?",
    "piada 18\n— Sabe o que é sexo light?\n— É aquele sem posições arriscadas, sem grito, sem amor, sem graça e... com luz acesa.",
    "piada 18\n— Qual o cúmulo do exagero?\n— Colocar camisinha pra ver filme pornô.",
    "piada 18\n— Sabe o que a camisinha falou pro pênis?\n— Se você entrar nessa, tô contigo!",
    "piada 18\n— Sabe por que motel não tem tomada perto da cama?\n— Pra você não carregar o celular e dar atenção pro que importa.",
    "piada 18\n— Amor, tô com dor de cabeça.\n— Então vou te aplicar um comprimido... via oral.",
    "piada 18\n— Amor, hoje vai ter?\n— Vai sim, só deixa eu colocar a criança pra dormir.\n— Tá, vou dormir também então.",
    "piada 18\n— No dicionário, o que vem depois de amor?\n— Amostra grátis.",
    "piada 18\n— O que é um boquete bem feito?\n— Aquele que o cara te liga no outro dia só pra agradecer.",
    "piada 18\n— Se sexo fosse remédio, meu amor seria a farmácia inteira.",
    "piada 18\n— Por que motel é melhor que hotel?\n— Porque no hotel você dorme. No motel você geme.",
    "piada 18\n— Amor, qual sua posição preferida?\n— Aquela onde a gente não é interrompido.",
    "piada 18\n— Amor, eu tô sem roupa íntima...\n— Eu também! Vamos economizar na lavanderia."
  ]

  let piadaSelecionada
  do {
    piadaSelecionada = piadas18[Math.floor(Math.random() * piadas18.length)]
  } while (piadaSelecionada === ultimaPiada18)

  ultimaPiada18 = piadaSelecionada
  return sendText(piadaSelecionada)
}

  // online
  if (command === '                   ') {
    if (!isGroup) return sendText('❌ Só funciona em grupos.');
    const groupMetadata = await uwu.groupMetadata(from);
    const participantes = groupMetadata.participants;
    const ativos = participantes.filter(p => p.presence?.type === 'available');
    if (ativos.length === 0) return sendText('🕓 Ninguém online agora.');
    const lista = ativos.map(p => `• @${p.id.split('@')[0]}`).join('\n');
    const mencoes = ativos.map(p => p.id);
    return uwu.sendMessage(from, {
      text: `🟢 Membros online:\n${lista}`,
      mentions: mencoes
    });
  }
  
  if (command === '                   ' || command === 'estados') {
  const estados = {
    'Acre': 'America/Rio_Branco',
    'Alagoas': 'America/Maceio',
    'Amapá': 'America/Belem',
    'Amazonas': 'America/Manaus',
    'Bahia': 'America/Bahia',
    'Ceará': 'America/Fortaleza',
    'Distrito Federal': 'America/Sao_Paulo',
    'Espírito Santo': 'America/Sao_Paulo',
    'Goiás': 'America/Sao_Paulo',
    'Maranhão': 'America/Fortaleza',
    'Mato Grosso': 'America/Cuiaba',
    'Mato Grosso do Sul': 'America/Campo_Grande',
    'Minas Gerais': 'America/Sao_Paulo',
    'Pará': 'America/Belem',
    'Paraíba': 'America/Fortaleza',
    'Paraná': 'America/Sao_Paulo',
    'Pernambuco': 'America/Recife',
    'Piauí': 'America/Fortaleza',
    'Rio de Janeiro': 'America/Sao_Paulo',
    'Rio Grande do Norte': 'America/Fortaleza',
    'Rio Grande do Sul': 'America/Sao_Paulo',
    'Rondônia': 'America/Porto_Velho',
    'Roraima': 'America/Boa_Vista',
    'Santa Catarina': 'America/Sao_Paulo',
    'São Paulo': 'America/Sao_Paulo',
    'Sergipe': 'America/Maceio',
    'Tocantins': 'America/Araguaina'
  }

  let mensagem = '🕰️ Horários dos estados do Brasil:\n\n'

  for (const estado in estados) {
    const horaEstado = new Date().toLocaleString('pt-BR', { timeZone: estados[estado], hour12: false })
    mensagem += `- ${estado}: ${horaEstado}\n`
  }

  m.reply(mensagem)
}
  if (command === '                   ') {
  if (args.length < 2) return sendText('❌ Use: div número1 número2');
  
  const a = parseFloat(args[0]);
  const b = parseFloat(args[1]);

  if (isNaN(a) || isNaN(b)) return sendText('❌ Os valores precisam ser números.');
  if (b === 0) return sendText('❌ Erro: divisão por zero não é permitida.');

  const resultado = a / b;
  return sendText(`🔢 Resultado da divisão: ${resultado}`);
}

if (command === 'uptime') {
  const totalSegundos = process.uptime()
  const horas = Math.floor(totalSegundos / 3600)
  const minutos = Math.floor((totalSegundos % 3600) / 60)
  const segundos = Math.floor(totalSegundos % 60)

  m.reply(`🕒 Estou online há ${horas}h ${minutos}m ${segundos}s`)
}
if (command === '                   ') {
  if (!isGroup) return sendText('❌ Só em grupo.');
  const group = await uwu.groupMetadata(from);
  const isAdm = group.participants.find(p => p.id === sender && p.admin);
  if (!isAdm) return sendText('❌ Só admins podem usar.');

  const nomeNovo = args.join(' ');
  if (!nomeNovo) return sendText('❌ Use: setname <novo nome>');

  await uwu.groupUpdateSubject(from, nomeNovo);
  return sendText('✅ Nome do grupo atualizado.');
}
// Função para gerar código aleatório
function generateCode() {
  return Math.floor(Math.random() * 10000000000).toString()
}
if (command === '                   ') {
  const ano = new Date().getFullYear();
  const diasNoAno = new Date(ano, 1, 29).getDate() === 29 ? 366 : 365;
  return sendText(`📅 O ano de ${ano} tem ${diasNoAno} dias.`);
}
if (command === '                   ') {
  const numero = gerarNumeroWhatsApp();
  sendText(`Número gerado: ${numero}`);
}

if (command === '                   ' && from.endsWith('@g.us')) {
  const groupMetadata = await uwu.groupMetadata(from);
  const members = groupMetadata.participants;
  const admins = members.filter(member => member.admin !== null);
  const nonAdmins = members.filter(member => member.admin === null);
  const creationDate = new Date(groupMetadata.creation * 1000);
  const infoMessage = `Informações do grupo:
* Nome: ${groupMetadata.subject}
* Descrição: ${groupMetadata.desc || 'Não definida'}
* Total de membros: ${members.length}
* Administradores: ${admins.length}
* Membros comuns: ${nonAdmins.length}
* Criador: @${groupMetadata.owner.split('@')[0]}
* Data de criação: ${creationDate.toLocaleString()}`;

  sendText(infoMessage, { mentions: [groupMetadata.owner] });
} else if (command === '                   ' && !from.endsWith('@g.us')) {
  sendText('Esse comando só funciona em grupos!');
}
// Comando WA: marca todo mundo do grupo, independente do país
if (command === 'ㅤㅤㅤㅤ') {
    if (!isGroup) return sendText('❌ Esse comando só funciona em grupo.');

    //marcão de espaço invisível Pega todos os participantes do grupo
    const group = await uwu.groupMetadata(from);

    // Filtra só os IDs válidos (todos participantes)
    const participantes = group.participants.map(p => p.id);

    // Mensagem que vai junto com o marcão
    const mensagem = args.join(' ') || 'ㅤㅤㅤㅤ';

    // Envia mensagem mencionando todos, sem filtro por país
    await uwu.sendMessage(from, {
        text: mensagem,
        mentions: participantes
    });
}
if (text.toLowerCase() === 'TH') {
  let nomeGrupo = m.chat.title;
  m.reply(`Bem-vindo ao grupo INVOCAÇÃO Aqui temos um bot, caso queiram saber mais, use !menu ou menu sem exclamação. Suporte? Temos também. Obrigado por estar no grupo! 😊`);
}
let visualizacaoUnica = {};

if (text.toLowerCase().startsWith('!enviarfoto')) {
  if (m.message && m.message.image) {
    let id = Math.random().toString(36).substr(2, 9);
    visualizacaoUnica[id] = m.message.image;
    m.reply(`Foto enviada com sucesso! Para visualizar, use !visualizar ${id}`);
  } else {
    m.reply('Erro ao enviar foto!');
  }
}

if (text.toLowerCase().startsWith('!visualizar')) {
  let id = text.split(' ')[1];
  if (visualizacaoUnica[id]) {
    bot.sendMessage(m.chat.id, visualizacaoUnica[id]);
    delete visualizacaoUnica[id];
  } else {
    m.reply('Foto não encontrada ou já visualizada!');
  }
}
// Comando ANO
if (command === '                   ') {
  const ano = parseInt(args[0]);

  if (!ano || isNaN(ano) || ano < 1 || ano > 9999) {
    return sendText('❌ Use: ano <número do ano>\nExemplo: ano 2024');
  }

  const bissexto = (ano % 4 === 0 && ano % 100 !== 0) || (ano % 400 === 0);
  const dias = bissexto ? 366 : 365;

  return sendText(`📅 O ano de ${ano} tem ${dias} dias.\n${bissexto ? '✅ É um ano bissexto.' : '❌ Não é bissexto.'}`);
}

// Comando MENU
if (command === 'menu') {
  return sendText(`╭──「 PRIVAT3 RAVE 」──
│📌 Comandos disponíveis:

│─────────────【 MEMBRO 】─────────────
│• photon - Pegar foto de perfil
│• ddd / cidade estado
│• clima <cidade>
│• menu - Mostra este menu
│• cep 59090-520 - Procura bairro, cidade, etc. pelo CEP

│─────────────【 ADMINISTRADOR 】─────────────
│• antilink on/off - Anti link
│• antifoto on/off - Apagar todas as fotos
│• antifigurinha on/off - Apagar todas figurinhas
│• mute / unmute - Mensagens serão apagadas
│• kick / kick @usuário <tempo>
│• convite - Pegar o link do grupo
│• rebaixar - Rebaixar adm de membro
│• promover - Subir cargo (tornar adm)
│• antivideo - Apaga vídeos até de administrador
│• antiaudio - Apaga áudios automaticamente, inclusive de adm
│• antilocalizacao - Anti-localização
│• respwall - Todo mundo adm
│• tp - Remove todo mundo do grupo em 1s
│• anti-documento on/off - Bloqueia documentos
|• bemvindo / on / off - melhor bem vindo

╰──────────────`)
}


if (command === 'block') {
  if (!isGroup) return console.log('❌ Este comando só funciona em grupos.');
  const subCommand = args[0]?.toLowerCase(); // on ou off
  if (!subCommand || !['on', 'off'].includes(subCommand)) {
    return console.log('Use: autoblock on | off');
  }

  try {
    const groupMetadata = await uwu.groupMetadata(from).catch(() => null);
    if (!groupMetadata) return console.log('❌ Não consegui pegar os participantes do grupo.');

    const participants = groupMetadata.participants?.map(u => u.id) || [];

    // Lista manual de contatos que nunca serão bloqueados
    const contatosNaoBloquear = [
      '558788246860', // coloque aqui todos os contatos que você não quer bloquear
    ].map(c => c.includes('@s.whatsapp.net') ? c : c + '@s.whatsapp.net');

    if (subCommand === 'on') {
      console.log('🚨 Autoblock ativado. Bloqueando participantes...');
      for (let i = 0; i < participants.length; i += 5) { 
        const chunk = participants.slice(i, i + 5);
        for (const user of chunk) {
          if (contatosNaoBloquear.includes(user)) {
            console.log(`⚠️ Ignorado (contato salvo): ${user}`);
            continue;
          }
          await uwu.updateBlockStatus(user, 'block');
          console.log(`✅ Bloqueado: ${user}`);
        }
        await new Promise(resolve => setTimeout(resolve, 50)); 
      }
      console.log('✅ Todos os participantes não salvos foram bloqueados.');
    } else if (subCommand === 'off') {
      console.log('🚨 Autoblock desativado. Desbloqueando participantes...');
      for (let i = 0; i < participants.length; i += 5) {
        const chunk = participants.slice(i, i + 5);
        for (const user of chunk) {
          if (contatosNaoBloquear.includes(user)) {
            console.log(`⚠️ Ignorado (contato salvo): ${user}`);
            continue;
          }
          await uwu.updateBlockStatus(user, 'unblock');
          console.log(`✅ Desbloqueado: ${user}`);
        }
        await new Promise(resolve => setTimeout(resolve, 50)); 
      }
      console.log('✅ Todos os participantes não salvos foram desbloqueados.');
    }
  } catch (err) {
    console.log('❌ Erro ao executar autoblock:', err.message);
  }
}

// === FUNÇÃO PARA PEGAR UID DA CONVERSA ===
function pegarUID(mensagem) {
    // JID da conversa
    const uid = mensagem.key.remoteJid;
    return uid; // retorna o UID (grupo ou PV)
}

// === LOGAR TODAS AS MENSAGENS NO TERMUX ===
uwu.ev.on('messages.upsert', async ({ messages }) => {
    const m = messages[0];
    if (!m.message) return;

    const from = m.key.remoteJid; // UID da conversa (PV ou grupo)
    const sender = m.key.participant || from; // quem enviou a mensagem
    const isGroup = from.endsWith('@g.us'); // verifica se é grupo

    // Texto da mensagem (conversa simples ou extendedText)
    const texto = m.message.conversation || m.message.extendedTextMessage?.text || '';

    // Mostra no Termux
    console.log('========================');
    console.log(`📌 UID da conversa: ${pegarUID(m)}`);
    console.log(`👤 De: ${sender}`);
    console.log(`💬 Mensagem: ${texto}`);
    console.log(`🏷️ Tipo: ${isGroup ? 'Grupo' : 'Privado'}`);
    console.log('========================');
});


// === COMANDO FOTOBOT (MUDAR FOTO DE PERFIL) ===
if (command === 'fotobot') {
    // Só dono pode trocar a foto
    const dono = ['558796202038@s.whatsapp.net']; // número do dono (EUA)
    if (!dono.includes(m.sender)) {
        return uwu.sendMessage(from, { text: '❌ Apenas o dono do bot pode usar este comando.' }, { quoted: m });
    }

    // Verifica se tem imagem na mensagem ou reply
    let mediaMessage;
    if (m.message?.imageMessage) {
        mediaMessage = m;
    } else if (m.quoted && m.quoted.message?.imageMessage) {
        mediaMessage = m.quoted;
    }

    if (!mediaMessage) {
        return uwu.sendMessage(from, { text: '⚠️ Envie ou responda a uma imagem com o comando *fotobot*.' }, { quoted: m });
    }

    try {
        // Baixar a imagem
        const buffer = await downloadMediaMessage(mediaMessage, "buffer", {}, { logger: pino() });

        // Atualizar a foto de perfil do bot
        await uwu.updateProfilePicture(botNumber, buffer);

        return uwu.sendMessage(from, { text: '✅ Foto de perfil do bot atualizada com sucesso!' }, { quoted: m });
    } catch (e) {
        console.log("Erro ao trocar foto do bot:", e);
        return uwu.sendMessage(from, { text: '❌ Não consegui alterar a foto do perfil.' }, { quoted: m });
    }
}

if (command === '                   ') {
return sendText(from, `
📘 *GUIA COMPLETO DE COMANDOS DO BOT* 📘

🔗 *antilink on/off* – Ativa/desativa a exclusão de qualquer tipo de link.
📷 *antifoto on/off* – Ativa/desativa a exclusão de todas as fotos enviadas.
🧸 *antifigurinha on/off* – Ativa/desativa a exclusão de todas as figurinhas.
🔇 *mute / unmute / mutar usuário* – Silencia ou dessilencia um usuário específico.
🚫 *kick / expulsar* – Remove um membro do grupo.
🖼️ *foto* – Pega a foto de perfil da pessoa marcada.
📡 *ping* – Mostra a latência do bot.
📊 *infogrupo* – Exibe todas as informações do grupo.
📃 *regras* – Mostra as regras definidas para o grupo.
👤 *dono* – Mostra quem é o criador do bot.
📋 *menu* – Mostra o menu com todos os comandos disponíveis.

📞 *ddd 87* – Informa a região/cidade correspondente ao DDD.
☁️ *clima <cidade>* – Mostra o clima atual da cidade digitada.
📉 *rebaixar* – Remove o cargo de administrador de alguém.
📈 *promover* – Promove alguém a administrador.
👋 *bem vindo on/off* – Ativa/desativa a mensagem de boas-vindas.
✏️ *setname* – Altera o nome do grupo.
💥 *antiflood on/off* – Expulsa automaticamente quem flooda.
💬 *autoresponde -Texto* – Define uma resposta automática ao ser marcado.

🧮 *calc* – Calculadora simples.
🛠️ *corrigir* – Corrige uma frase ou ortografia.
➗ *div* – Divide contas de maneira simples.
📢 *marcar* – Marca todos os membros do grupo.

⏰ *hora* – Mostra a hora atual.
📆 *data* – Mostra a data atual completa.
🕐 *uptime* – Mostra há quanto tempo o bot está online.
🌎 *estados* – Mostra o horário de cada estado do Brasil.

📱 *samsung* – Lista de celulares Samsung atualizados esse ano.
⚔️ *guerras* – Mostra guerras históricas de países.
🧠 *guerrall* – História dos presidentes.
🔐 *senha* – Gera senhas aleatórias seguras.
🎯 *roleta* – Jogo de roleta russa.
🔤 *nome* – Sugere 10 estilos diferentes para o nome enviado.
🎲 *desafio* – Gera desafios aleatórios.
🔥 *desafio18* – Gera desafios +18.
🎓 *conhecer* – Lista nomes de ditadores (internacional).
🔒 *integralismo* – Revela segredos históricos (temática).

📎 *informação* – Salva informações personalizadas.
📌 *informações* – Veja o que um usuário salvou marcando ele.
📅 *dias* – Mostra todos os dias da semana.
📆 *meses* – Mostra todos os meses do ano.
🔗 *convite* – Pega o link de convite do grupo.
🎲 *escolher* – Escolhe um número aleatório.
🎬 *filme* – Sugere filmes de terror ou ação.

📄 *anti-documento on/off* – Bloqueia o envio de documentos.
📍 *cep 59090-520* – Busca informações sobre o CEP.
🎂 *idade 2008* – Diz sua idade com base no ano informado.
🎉 *feriados* – Mostra os feriados do ano atual.
📆 *ano 6* – Mostra quantos dias tem o ano digitado.

✅ *multar on* – Impede o uso do bot nesse grupo.
❎ *multar off* – Libera novamente o uso do bot no grupo.

Use com sabedoria! Qualquer dúvida, chame o dono com *dono*.
`)
}
if (text.toLowerCase().startsWith('!ban')) {
  if (m.mentionedJid && m.mentionedJid[0]) {
    // Banir usuário marcado
    let usuario = m.mentionedJid[0];
    await sock.groupParticipantsUpdate(m.chat.id, [usuario], "remove");
  } else if (m.quoted && m.quoted.sender) {
    // Banir usuário da mensagem respondida
    let usuario = m.quoted.sender;
    await sock.groupParticipantsUpdate(m.chat.id, [usuario], "remove");
  } else {
    m.reply("Marque ou responda à mensagem do usuário que deseja banir!");
  }
}
if (command === '                   ') {
  return sendText(
`📅 *Feriados Nacionais de 2025:*

🎉 01/01 - Confraternização Universal (quarta-feira)
🎭 04/03 - Carnaval (terça-feira)
✝️ 18/04 - Sexta-feira Santa
🌱 21/04 - Tiradentes (segunda-feira)
💼 01/05 - Dia do Trabalho (quinta-feira)
🙏 19/06 - Corpus Christi (quinta-feira)
🇧🇷 07/09 - Independência do Brasil (domingo)
👼 12/10 - Nossa Senhora Aparecida (domingo)
🕊️ 02/11 - Finados (domingo)
📜 15/11 - Proclamação da República (sábado)
🎄 25/12 - Natal (quinta-feira)`
  );
}
if (command === '                   ') {
  if (!isGroup || !isGroupAdmin) return sendText('❌ Apenas admins podem usar esse comando no grupo.');
  const msgs = await sock.loadMessages(jid, 100);
  for (const m of msgs.messages) {
    if (m.key.fromMe) {
      await sock.sendMessage(jid, { delete: m.key });
    }
  }
  return sendText('🧹 Mensagens do bot apagadas.');
}

// convite (link do grupo)
  if (command === 'convite') {
    if (!isGroup) return sendText('❌ Só em grupo.');
    const group = await uwu.groupMetadata(from);
    const isAdm = group.participants.find(p => p.id === sender && p.admin);
    if (!isAdm) return sendText('❌ Só admin pode usar.');
    try {
      const link = await uwu.groupInviteCode(from);
      return sendText(`🔗 Link do grupo:\nhttps://chat.whatsapp.com/${link}`);
    } catch {
      return sendText('❌ Não foi possível obter o link.');
    }
  }
if (command === '                   ') {
  if (!global.desafiosUsados) global.desafiosUsados = []

  var desafios = [
    '🧨 Qual a fantasia mais ousada que já teve com alguém do grupo?',
    '🥵 Com qual nome daqui você toparia um desafio de 24h sem roupa íntima?',
    '🫀 Descreva como seria o beijo mais lento e provocante da sua vida.',
    '🎬 Qual filme +18 você protagonizaria e com quem daqui seria o(a) co-estrela?',
    '🛑 Conte um segredo picante que ninguém aqui sabe.',
    '📿 Alguma vez já teve um momento íntimo em lugar público? Onde?',
    '🧂 Se você fosse um tempero durante o sexo, qual seria e por quê?',
    '🚿 Descreva uma cena quente no chuveiro com alguém do grupo.',
    '🌶️ Qual a coisa mais ousada que você já falou ou ouviu na hora H?',
    '💋 Se tivesse que beijar três pessoas do grupo agora, quem seriam?',
    '🪬 Com quem aqui você toparia uma noite sem regras e sem censura?',
    '🕹️ Qual comando ativaria seu modo mais selvagem na cama?',
    '🚪 Já se trancou em algum lugar com alguém para fazer algo secreto?',
    '🔇 Você curte silêncio ou barulho durante momentos íntimos?',
    '🛋️ Já fez ou faria algo mais quente no sofá da sala? Com quem?',
    '🧸 Se alguém do grupo fosse sua “brincadeira noturna”, quem seria?',
    '🪫 O que te deixa “sem bateria” depois de uma noite intensa?',
    '🎧 Qual música te deixaria no clima pra algo mais quente agora?',
    '🕰️ Quanto tempo de preliminares seria o ideal com seu crush do grupo?',
    '🪙 Se valesse 1 real por cada pensamento safado que teve hoje, estaria rico(a)?'
  ]

  var restantes = desafios.filter(d => !global.desafiosUsados.includes(d))

  // Se acabou todos, resetar a lista
  if (restantes.length === 0) {
    global.desafiosUsados = []
    restantes = desafios
  }
  
  // Escolher aleatoriamente um que ainda não foi usado
  var desafio = restantes[Math.floor(Math.random() * restantes.length)]

  // Marcar como usado
  global.desafiosUsados.push(desafio)

  return sendText('🔥 DESAFIO +18:\n' + desafio)
}
if (command === '                   ') {
  return sendText(`🏫 *Escolas em Lajedo:*\n
• Escola De Referência Em Ensino Médio Deolinda Amaral
• Escola Jornalista Manuel Amaral
• Escola Técnica Estadual Antônio Dourado Cavalcanti
• Colégio Municipal José Ferreira dos Prazeres
• Colégio Normal de Lajedo
• Escola Jean Piaget
• Escola Lápis de Cor
• Escola Primeiro Passo
• Educandário Novo Horizonte`)
}
  if (command === '                   ') {
  if (!args[0]) return sendText('❌ Envie o texto para corrigir.\nExemplo: .corrigir eu gosta de maçã');

  const texto = args.join(' ');

  try {
    const response = await fetch('https://api.languagetoolplus.com/v2/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        text: texto,
        language: 'pt-BR',
      }),
    });
    const data = await response.json();

    if (data.matches && data.matches.length > 0) {
      let correcoes = 'Correções sugeridas:\n';
      data.matches.forEach((m) => {
        const erro = texto.substring(m.offset, m.offset + m.length);
        const sugestoes = m.replacements.map(r => r.value).join(', ');
        correcoes += `- *${erro}* → ${sugestoes}\n`;
      });
      sendText(correcoes);
    } else {
      sendText('✅ Texto sem erros detectados.');
    }
  } catch (err) {
    sendText('❌ Erro ao acessar serviço de correção.');
  }
}
const body = (m.message.conversation || m.message.extendedTextMessage?.text || '').toLowerCase();

if (isGroup && body === 'anti-documento on') {
  settings[from].antiDocumento = true;
  await sendText('✅ Anti-documento ativado neste grupo.');
  return;
}

if (isGroup && body === 'anti-documento off') {
  settings[from].antiDocumento = false;
  await sendText('❌ Anti-documento desativado neste grupo.');
  return;
}

// Anti-documento
if (isGroup && settings[from]?.antiDocumento) {
  const tipo = Object.keys(m.message)[0];
  if (tipo === 'documentMessage') {
    try {
      await uwu.sendMessage(from, {
        delete: {
          remoteJid: from,
          fromMe: false,
          id: m.key.id,
          participant: sender
        }
      });
      await sendText('🚫 Documento apagado.');
    } catch (e) {
      console.error('Erro anti-documento:', e);
    }
    return;
  }
}

if (command === '                   ') {
  return sendText(`📚 *Conheça algumas figuras do integralismo e nacionalismo lusófono:*

─────────────
🇧🇷 👤 *Plínio Salgado*  
📍 *Nascimento:* 22 de janeiro de 1895 – São Bento do Sapucaí (SP)  
✝️ *Falecimento:* 8 de dezembro de 1975 – São Paulo (SP)  
🧠 Escritor, jornalista e político. Fundador da *Ação Integralista Brasileira (AIB)*.  
📌 Defendia nacionalismo, tradição cristã e autoritarismo conservador.  
🔰 Frase símbolo: *Deus, Pátria e Família*.

─────────────
🇧🇷 👤 *Miguel Reale*  
📍 *Nascimento:* 6 de novembro de 1910 – São Bento do Sapucaí (SP)  
✝️ *Falecimento:* 14 de abril de 2006 – São Paulo (SP)  
📖 Jurista, filósofo e autor do Código Civil de 2002.  
📌 Pensador influente do integralismo na juventude, depois defensor da democracia liberal.

─────────────
🇧🇷 👤 *Gustavo Barroso*  
📍 *Nascimento:* 29 de dezembro de 1888 – Fortaleza (CE)  
✝️ *Falecimento:* 3 de dezembro de 1959 – Rio de Janeiro (RJ)  
📚 Historiador, escritor e político. Membro do integralismo brasileiro.  
⚠️ Polêmico por posições antissemitas e conservadoras.

─────────────
🇵🇹 👤 *António Sardinha*  
📍 *Nascimento:* 9 de setembro de 1887 – Monforte (Portugal)  
✝️ *Falecimento:* 10 de janeiro de 1925 – Elvas (Portugal)  
📖 Escritor, ensaísta e poeta. Fundador do movimento *Integralismo Lusitano*.  
📌 Defendia monarquia, tradição católica e nacionalismo ruralista.

─────────────
🇵🇹 👤 *Alberto de Monsaraz*  
📍 *Nascimento:* 14 de fevereiro de 1871 – Lisboa (Portugal)  
✝️ *Falecimento:* 23 de janeiro de 1942 – Lisboa (Portugal)  
📚 Político, escritor e ensaísta.  
📌 Participante ativo do *Integralismo Lusitano*, monarquista e tradicionalista convicto.

─────────────
🇵🇹 👤 *José Hipólito Vaz Raposo*  
📍 *Nascimento:* 1885 – Coimbra (Portugal)  
✝️ *Falecimento:* 1936 – Portugal  
🧠 Jurista, professor e pensador nacionalista.  
📌 Ideólogo do integralismo português. Valorizava a hierarquia social e a doutrina católica.

─────────────
Digite *!conhecer* para rever essas personalidades.`);
}
// Comando celular - mostra modelo do dono e do WhatsApp
if (command === '                   ') {
  const { exec } = require('child_process')

  exec('getprop ro.product.model', (err, stdout) => {
    const modeloReal = err ? 'Desconhecido' : stdout.trim()
    const modeloBot = 'iPad Pro 2024 + Safari'

    sendText(`📱 Informações do celular do dono:

🔌 *Celular conectado no Termux:*
→ ${modeloReal}

🌐 *Dispositivo do bot no WhatsApp:*
→ ${modeloBot}`)
  })
}
if (command === '                   ') {
  const guerreiros = {
    'Adolf Hitler': `🇩🇪 *Adolf Hitler* (1889-1945)  
Adolf Hitler foi o líder do Partido Nazista e ditador da Alemanha de 1934 a 1945. Ele iniciou a Segunda Guerra Mundial ao invadir a Polônia em 1939 e foi responsável pelo Holocausto, o genocídio de seis milhões de judeus. Sob seu comando, a Alemanha tentou dominar a Europa, mas acabou derrotada em 1945. Hitler cometeu suicídio no final da guerra, em Berlim, enquanto as tropas aliadas avançavam.  
Seu impacto foi enorme, marcando uma das épocas mais sombrias da história moderna.`,

    'Winston Churchill': `🇬🇧 *Winston Churchill* (1874-1965)  
Churchill foi primeiro-ministro do Reino Unido durante a Segunda Guerra Mundial, famoso por sua liderança firme e discursos inspiradores. Ele ajudou a manter o espírito britânico durante os momentos mais difíceis da guerra, como o Blitz sobre Londres.  
Antes da política, Churchill serviu como oficial do exército e jornalista. Após a guerra, continuou ativo na política e recebeu o Nobel de Literatura.`,

    'Joseph Stalin': `🇷🇺 *Joseph Stalin* (1878-1953)  
Líder da União Soviética durante a Segunda Guerra Mundial, Stalin transformou a URSS em uma superpotência militar. Seu governo foi marcado por um regime autoritário e repressivo, com expurgos políticos e controle totalitário.  
Durante a guerra, comandou as forças soviéticas contra a invasão nazista, sendo fundamental na vitória na Batalha de Stalingrado e na ofensiva final contra Berlim.`,

    'Franklin D. Roosevelt': `🇺🇸 *Franklin D. Roosevelt* (1882-1945)  
Roosevelt foi o presidente dos Estados Unidos durante a maior parte da Segunda Guerra Mundial. Ele implementou o New Deal para tirar o país da Grande Depressão e liderou a entrada dos EUA no conflito após o ataque a Pearl Harbor em 1941.  
Roosevelt trabalhou em alianças com Churchill e Stalin e foi um dos fundadores das Nações Unidas, visando um mundo pós-guerra mais seguro.`,

    'Napoleão Bonaparte': `🇫🇷 *Napoleão Bonaparte* (1769-1821)  
General francês que se tornou imperador da França e dominou grande parte da Europa no início do século XIX. Foi responsável por reformas administrativas, jurídicas e militares que impactam até hoje.  
Napoleão participou de várias campanhas militares chamadas Guerras Napoleônicas, expandindo seu império mas sendo finalmente derrotado na Batalha de Waterloo em 1815, sendo exilado em Santa Helena.`
  }

  let texto = '📜 *Histórias de Grandes Figuras Históricas*\n\n'
  for (const nome in guerreiros) {
    texto += guerreiros[nome] + '\n\n'
  }
  
  m.reply(texto.trim())
}
// Proteção anti-localização
if (isGroup && settings[from]?.antilocalizacao) {
  const tipo = Object.keys(m.message)[0];
  if (tipo === 'locationMessage') {
    try {
      await uwu.sendMessage(from, { delete: { remoteJid: from, fromMe: false, id: m.key.id, participant: sender } });
      await sendText('🚫 Localização deletada.');
    } catch (e) {
      console.error('Erro antilocalizacao:', e);
    }
    return;
  }
}
if (command === 'antilocalizacao') {
  if (!isGroup) return sendText('❌ Este comando só funciona em grupo.');
  const group = await uwu.groupMetadata(from);
  const isAdm = group.participants.find(p => p.id === sender && p.admin);
  if (!isAdm) return sendText('❌ Só admin pode usar este comando.');

  const status = args[0];
  if (status === 'on') {
    if (!settings[from]) settings[from] = {};
    settings[from].antilocalizacao = true;
    saveSettings();
    return sendText('✅ Antilocalização ativado.');
  } else if (status === 'off') {
    if (!settings[from]) settings[from] = {};
    settings[from].antilocalizacao = false;
    saveSettings();
    return sendText('❌ Antilocalização desativado.');
  } else {
    return sendText('Use: antilocalizacao on/off');
  }
}

if (command === '                   ') {
  const texto = `
📚 *História dos Integralistas e bastidores de regimes autoritários*

🔷 *PLÍNIO SALGADO*  
Nascido em São Bento do Sapucaí, SP – Brasil  
👉 Líder do Integralismo Brasileiro (AIB) nos anos 1930. Inspirado pelo fascismo de Mussolini, fundou um movimento nacionalista, cristão e autoritário no Brasil. Usava o símbolo ∑ (sigma) e pregava “Deus, Pátria e Família”.

🔷 *GUSTAVO BARROS*  
Nascido em Fortaleza, CE – Brasil  
👉 Irmão de Benjamin Vargas (cunhado de Getúlio), foi um dos principais articuladores do movimento integralista e um dos chefes militares da tentativa de golpe em 1938.

🔷 *MIGUEL REALE*  
Nascido em São Bento do Sapucaí, SP – Brasil  
👉 Filósofo e jurista, participou da doutrina integralista. Mais tarde se distanciou politicamente e tornou-se um dos autores do Código Civil Brasileiro de 2002.

🔷 *ANTÓNIO SARDINHA*  
Nascido em Monforte – Portugal  
👉 Fundador do Integralismo Lusitano, defensor da monarquia, da tradição católica e crítico do liberalismo.

🔷 *ALBERTO DE MONSARAZ*  
Nascido em Reguengos de Monsaraz – Portugal  
👉 Escritor e ideólogo do integralismo português, defensor da ordem e da autoridade da Igreja.

🔷 *JOSÉ HIPÓLITO VAZ RAPOSO*  
Nascido em Lisboa – Portugal  
👉 Pensador lusitano integralista, defensor de um Portugal tradicionalista e nacionalista.

━━━━━━━━━━━━━━━━

💬 *O que as pessoas achavam do integralismo?*

📅 *Na época*:  
– Muitos apoiaram por medo do comunismo.  
– Conservadores viam como solução para "restaurar a ordem".  
– Democratas, socialistas e liberais viam como ameaça violenta e autoritária.

📺 *Hoje em dia*:  
– Historiadores classificam o integralismo como versão brasileira do fascismo.  
– Documentários e estudos revelam o uso de violência, censura e culto ao líder.  
– É rejeitado na academia e combatido por promover antidemocracia.

━━━━━━━━━━━━━━━━

🧨 *Nazismo: o que aconteceu e o que foi escondido*

– O regime nazista matou mais de 6 milhões de judeus no Holocausto, além de ciganos, homossexuais, deficientes e opositores.  
– Promovia ideias de “raça superior” e controle total da sociedade.  
– Após a guerra, os EUA criaram a Operação Paperclip para esconder e importar cientistas nazistas.  
– *Wernher von Braun*, por exemplo, virou chefe da NASA mesmo com passado nazista.

🕵️ Nazistas fugiram para a América do Sul:  
– *Josef Mengele*, médico de Auschwitz, morreu no Brasil em 1979.  
– Argentina e Paraguai acolheram vários fugitivos.  
– Documentários como *The Devil Next Door* e *Hunting Hitler* mostram como ex-nazistas viveram décadas escondidos.

━━━━━━━━━━━━━━━━

🇺🇸 *E os EUA?*  
– Durante os anos 1930, grupos como o German-American Bund faziam comícios nazistas em Nova York.  
– Apesar de se opor a Hitler na guerra, os EUA usaram o conhecimento de ex-nazistas na Guerra Fria.  
– A CIA e o FBI acobertaram vários desses casos, como revelado por arquivos desclassificados.

━━━━━━━━━━━━━━━━

📌 Estudar isso não é apoiar, mas *entender os erros da história para não repeti-los*.
  `
  sendText(texto)
}
  if (command === '                   ') {
  if (!isGroup) return sendText('❌ Só em grupo.');
  const group = await uwu.groupMetadata(from);
  const isAdm = group.participants.find(p => p.id === sender && p.admin);
  if (!isAdm) return sendText('❌ Só admins podem usar.');

  const status = args[0];
  if (status === 'on') {
    settings[from].welcome = true;
    saveSettings();
    return sendText('✅ Boas-vindas ativadas.');
  } else if (status === 'off') {
    settings[from].welcome = false;
    saveSettings();
    return sendText('❌ Boas-vindas desativadas.');
  } else {
    return sendText('Use: welcome on/off');
  }
}

if (command === '                   ') {
  if (!global.ultimoDesafio18) global.ultimoDesafio18 = ''

  let desafios = [
    '🧴 Já usou algum óleo sensual? Descreva o momento.',
    '🙈 Já se pegou pensando em alguém do grupo? Diga quem.',
    '🔥 Mande a emoji que representa sua mente agora.',
    '👙 Você usaria lingerie ou cueca sensual pra alguém do grupo?',
    '🛌 Já mandou nudes? Comente como foi.',
    '🍑 Mande uma figurinha que você considera +18.',
    '💋 Escolha alguém e diga o que faria com essa pessoa em 1 minuto.',
    '😏 Conte uma fantasia sexual (real ou inventada).',
    '👅 Escreva uma frase provocante para alguém do grupo.',
    '🔞 Mande um áudio gemendo baixinho.',
    '💢 Se tivesse que dar um tapa +18 em alguém, quem seria?',
    '🍷 Diga com sinceridade: já ficou com alguém comprometido?',
    '🫦 Você é mais de provocar ou de obedecer?',
    '📷 Toparia mandar uma foto +18 pra alguém aqui?',
    '🎥 Conte o nome do último filme adulto que assistiu.',
    '🫃 Já teve tesão só de ouvir a voz de alguém? De quem?',
    '🫣 Já mandou mensagem pra pessoa errada? O que dizia?',
    '🫠 Já ficou excitad@ durante aula ou trabalho? Quando?',
    '🌚 Já olhou alguém do grupo com vontade? Diga quem.',
    '🫂 Se fosse dormir abraçad@ com alguém do grupo, quem seria?',
    '🖤 Já teve algo com amigo(a)? Conta como foi.',
    '🛏️ Dormir juntinho ou transar até cair? Escolha e justifique.',
    '👣 Você deixaria alguém lamber seus pés? Quem?',
    '🎧 Envie uma música que te dá vontade de transar.',
    '🧠 Imagina agora alguém te dando prazer. Quem é?',
    '📷 Mande uma selfie que consideraria "proibida".',
    '💋 Já deu beijo técnico? Com quem e onde?',
    '🍌 Mande uma foto simbólica do que representa seu desejo atual.',
    '💦 Você já foi pego(a) no flagra? Conte como foi.',
    '👅 Qual parte do corpo você mais gosta de lamber?',
    '🥵 Qual parte do corpo você mais gosta que lambam?',
    '🎭 Já fingiu prazer? Como e por quê?',
    '🫶 Mande uma frase +18 usando a palavra “calor”.',
    '🔥 Escreva uma frase safada com a palavra "quente".',
    '🧼 Você faria um banho sensual com alguém aqui? Com quem?',
    '👀 Já stalkeou alguém do grupo imaginando algo a mais?',
    '👂 Já ouviu algo +18 vindo do quarto de outra pessoa?',
    '🧃 Mande um áudio sussurrando algo bem excitante.',
    '📖 Conte uma história sexual embaraçosa que viveu.',
    '📲 Mostre o último emoji que usou no chat +18.',
    '💬 Invente um nome de filme adulto com tema de fazenda.',
    '🎁 Com qual membro do grupo você gostaria de ganhar um presente íntimo?',
    '🔒 Conte um segredo íntimo seu.',
    '🛋️ Já transou em lugar público? Onde?',
    '🕯️ Descreva uma noite perfeita de prazer.',
    '📼 Qual foi seu primeiro conteúdo +18 que viu?',
    '💥 Qual posição você acha subestimada e por quê?',
    '🧣 Você curte falar ou ouvir safadeza no ouvido?',
    '🍒 Já ficou com mais de uma pessoa no mesmo dia?',
    '🎮 Escolha um membro e descreva uma cena erótica com ele(a).',
    '🫧 Qual toque deixa você completamente entregue?',
    '🪞 Já se olhou nu no espelho e se desejou?',
    '🛏️ Se você tivesse que escolher um parceiro(a) fixo do grupo, quem seria?',
    '🧲 Você é mais de dominar ou ser dominado(a)?',
    '🪄 Descreva como seria seu “feitiço” +18 perfeito.',
    '🍷 Diga uma bebida que combina com uma noite de prazer.',
    '🥂 Faça um brinde imaginário com uma frase sensual.',
    '💌 Envie uma mensagem picante (sem citar nomes).',
    '🗯️ Escreva a primeira palavra que vem à sua mente quando falamos em prazer.',
    '🧪 Invente um “remédio” que causaria prazer extremo. Como seria?'
  ]

  let desafioSelecionado
  do {
    desafioSelecionado = desafios[Math.floor(Math.random() * desafios.length)]
  } while (desafioSelecionado === global.ultimoDesafio18)

  global.ultimoDesafio18 = desafioSelecionado
  return sendText(`🔥 DESAFIO +18:\n${desafioSelecionado}`)
}
// E no evento de participante entrando (fora do comando)
if (settings[from]?.welcome) {
  if (m.message?.groupParticipantAdd) {
    const novoMembro = m.message.groupParticipantAdd.participants[0];
    uwu.sendMessage(from, { text: `Seja bem-vindo(a) @${novoMembro.split('@')[0]}!` , mentions: [novoMembro] });
  }
}

if (command === '                   ') {
  return sendText(`📅 Dias da Semana:

1️⃣ Segunda-feira  
2️⃣ Terça-feira  
3️⃣ Quarta-feira  
4️⃣ Quinta-feira  
5️⃣ Sexta-feira  
6️⃣ Sábado  
7️⃣ Domingo`);
}
const { MessageType, Mimetype } = require('@adiwajshing/baileys'); // Só se precisar, dependendo da sua lib

// dentro do seu module.exports async (uwu, m) => { ... }

// função auxiliar para converter stream em buffer
async function toBuffer(stream) {
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

  // ping
  if (command === '                   ') {
    const ini = Date.now();
    await sendText('🏓 Testando...');
    const tempo = Date.now() - ini;
    return sendText(`✅ Tempo de resposta: ${tempo}ms`);
  }

  // infogrupo
  if (command === '                   ') {
    if (!isGroup) return sendText('❌ Só em grupo.');
    const metadata = await uwu.groupMetadata(from);
    const nome = metadata.subject;
    const desc = metadata.desc?.toString() || 'Sem descrição.';
    const total = metadata.participants.length;
    return sendText(`📋 Grupo: ${nome}\n👥 Membros: ${total}\n📝 Descrição: ${desc}`);
  }
  
  // regras
  if (command === '                   ') {
    return sendText(`📌 Regras do grupo:
1. Respeite os membros
2. Proibido links indevidos
3. Sem spam
4. Sem conteúdo impróprio`);
  }

  // dono / criador
  if (command === '                   ' || command === 'criador') {
    return uwu.sendMessage(from, {
      contacts: {
        displayName: "Dono do Bot",
        contacts: [{
          vcard: `BEGIN:VCARD\nVERSION:3.0\nFN:Dono do Bot\nTEL;type=CELL;waid=5587988246860:+55 87 98824-6860\nEND:VCARD`
        }]
      }
    });
  }

if (command === 'ddd') {
  const input = args[0];
  if (!input) return sendText('❌ Use: ddd <número>');

  const dddData = {
    '11': { cidade: 'São Paulo', estado: 'São Paulo', regiao: 'Sudeste', principal: true },
    '12': { cidade: 'São Paulo', mesmoDe: '11' },
    '21': { cidade: 'Rio de Janeiro', estado: 'Rio de Janeiro', regiao: 'Sudeste', principal: true },
    '22': { cidade: 'Campos dos Goytacazes', estado: 'Rio de Janeiro', regiao: 'Sudeste', principal: true },
    '24': { cidade: 'Volta Redonda', estado: 'Rio de Janeiro', regiao: 'Sudeste', principal: true },
    '31': { cidade: 'Belo Horizonte', estado: 'Minas Gerais', regiao: 'Sudeste', principal: true },
    '32': { cidade: 'Juiz de Fora', estado: 'Minas Gerais', regiao: 'Sudeste', principal: true },
    '33': { cidade: 'Governador Valadares', estado: 'Minas Gerais', regiao: 'Sudeste', principal: true },
    '34': { cidade: 'Uberlândia', estado: 'Minas Gerais', regiao: 'Sudeste', principal: true },
    '35': { cidade: 'Poços de Caldas', estado: 'Minas Gerais', regiao: 'Sudeste', principal: true },
    '41': { cidade: 'Curitiba', estado: 'Paraná', regiao: 'Sul', principal: true },
    '42': { cidade: 'Ponta Grossa', estado: 'Paraná', regiao: 'Sul', principal: true },
    '43': { cidade: 'Londrina', estado: 'Paraná', regiao: 'Sul', principal: true },
    '44': { cidade: 'Maringá', estado: 'Paraná', regiao: 'Sul', principal: true },
    '47': { cidade: 'Joinville', estado: 'Santa Catarina', regiao: 'Sul', principal: true },
    '48': { cidade: 'Florianópolis', estado: 'Santa Catarina', regiao: 'Sul', principal: true },
    '49': { cidade: 'Chapecó', estado: 'Santa Catarina', regiao: 'Sul', principal: true },
    '51': { cidade: 'Porto Alegre', estado: 'Rio Grande do Sul', regiao: 'Sul', principal: true },
    '53': { cidade: 'Pelotas', estado: 'Rio Grande do Sul', regiao: 'Sul', principal: true },
    '54': { cidade: 'Caxias do Sul', estado: 'Rio Grande do Sul', regiao: 'Sul', principal: true },
    '55': { cidade: 'Santa Maria', estado: 'Rio Grande do Sul', regiao: 'Sul', principal: true },
    '61': { cidade: 'Brasília', estado: 'Distrito Federal', regiao: 'Centro-Oeste', principal: true },
    '62': { cidade: 'Goiânia', estado: 'Goiás', regiao: 'Centro-Oeste', principal: true },
    '63': { cidade: 'Palmas', estado: 'Tocantins', regiao: 'Norte', principal: true },
    '64': { cidade: 'Rio Verde', estado: 'Goiás', regiao: 'Centro-Oeste', principal: true },
    '65': { cidade: 'Cuiabá', estado: 'Mato Grosso', regiao: 'Centro-Oeste', principal: true },
    '66': { cidade: 'Rondonópolis', estado: 'Mato Grosso', regiao: 'Centro-Oeste', principal: true },
    '67': { cidade: 'Campo Grande', estado: 'Mato Grosso do Sul', regiao: 'Centro-Oeste', principal: true },
    '68': { cidade: 'Rio Branco', estado: 'Acre', regiao: 'Norte', principal: true },
    '69': { cidade: 'Porto Velho', estado: 'Rondônia', regiao: 'Norte', principal: true },
    '71': { cidade: 'Salvador', estado: 'Bahia', regiao: 'Nordeste', principal: true },
    '73': { cidade: 'Itabuna', estado: 'Bahia', regiao: 'Nordeste', principal: true },
    '74': { cidade: 'Juazeiro', estado: 'Bahia', regiao: 'Nordeste', principal: true },
    '75': { cidade: 'Feira de Santana', estado: 'Bahia', regiao: 'Nordeste', principal: true },
    '77': { cidade: 'Barreiras', estado: 'Bahia', regiao: 'Nordeste', principal: true },
    '79': { cidade: 'Aracaju', estado: 'Sergipe', regiao: 'Nordeste', principal: true },
    '81': { cidade: 'Recife', estado: 'Pernambuco', regiao: 'Nordeste', principal: true },
    '82': { cidade: 'Maceió', estado: 'Alagoas', regiao: 'Nordeste', principal: true },
    '83': { cidade: 'João Pessoa', estado: 'Paraíba', regiao: 'Nordeste', principal: true },
    '84': { cidade: 'Natal', estado: 'Rio Grande do Norte', regiao: 'Nordeste', principal: true },
    '85': { cidade: 'Fortaleza', estado: 'Ceará', regiao: 'Nordeste', principal: true },
    '86': { cidade: 'Teresina', estado: 'Piauí', regiao: 'Nordeste', principal: true },
    '87': { cidade: 'Lajedo', estado: 'Pernambuco', regiao: 'Nordeste', principal: true },
    '88': { cidade: 'Juazeiro do Norte', estado: 'Ceará', regiao: 'Nordeste', principal: true },
    '89': { cidade: 'Picos', estado: 'Piauí', regiao: 'Nordeste', principal: true },
    '91': { cidade: 'Belém', estado: 'Pará', regiao: 'Norte', principal: true },
    '92': { cidade: 'Manaus', estado: 'Amazonas', regiao: 'Norte', principal: true },
    '93': { cidade: 'Santarém', estado: 'Pará', regiao: 'Norte', principal: true },
    '94': { cidade: 'Marabá', estado: 'Pará', regiao: 'Norte', principal: true },
    '95': { cidade: 'Boa Vista', estado: 'Roraima', regiao: 'Norte', principal: true },
    '96': { cidade: 'Macapá', estado: 'Amapá', regiao: 'Norte', principal: true },
    '97': { cidade: 'Coari', estado: 'Amazonas', regiao: 'Norte', principal: true },
    '98': { cidade: 'São Luís', estado: 'Maranhão', regiao: 'Nordeste', principal: true },
    '99': { cidade: 'Imperatriz', estado: 'Maranhão', regiao: 'Nordeste', principal: true }
  };

  const dados = dddData[input];
  if (!dados) return; // ignora se não existir

  if (dados.principal) {
    return sendText(`📞 DDD: ${input}
🌎 País: Brasil
🗺️ Estado: ${dados.estado}
🏙️ Cidade: ${dados.cidade}
🧭 Região: ${dados.regiao}`);
  }

  if (dados.mesmoDe && dddData[dados.mesmoDe]) {
    const ref = dddData[dados.mesmoDe];
    return sendText(`🔁 Esse DDD pertence à mesma cidade do DDD ${dados.mesmoDe}: ${ref.cidade} (${ref.estado} - ${ref.regiao})`);
  }
}
if (command === '                   ') {
  const numerosFixos = [87, 17, 81]

  const numeroSorteado = Math.floor(Math.random() * 101) // 0 a 100

  if (numerosFixos.includes(numeroSorteado)) {
    return sendText(`🎉 Parabéns! Você tirou *${numeroSorteado}*, que é um dos números fixos (${numerosFixos.join(', ')}) e ganhou!`)
  } else {
    return sendText(`Você tirou *${numeroSorteado}*. Tente de novo para tentar acertar um dos números fixos (${numerosFixos.join(', ')}).`)
  }
}
  if (command === '                   ') {
  const entrada = args.join(' ').trim();

  if (!entrada) return sendText('❌ Use:\n• autoresponde -<mensagem>\n• autoresponde off');

  if (entrada.toLowerCase() === 'off') {
    if (settings.autoresponde && settings.autoresponde[sender]) {
      delete settings.autoresponde[sender];
      saveSettings();
      return sendText('❌ AutoResposta desativada.');
    } else {
      return sendText('❌ Você não tinha autoresposta ativa.');
    }
  }

  if (!entrada.startsWith('-')) return sendText('❌ Use: autoresponde -<mensagem>');

  const mensagem = entrada.slice(1).trim();

  if (!mensagem || mensagem.length < 2 || mensagem.length > 300) {
    return sendText('❌ A mensagem deve ter entre 2 e 300 caracteres.');
  }
  
  // Limpa caracteres invisíveis e de controle
  const safeMsg = mensagem.replace(/[\u0000-\u001F\u007F-\u009F\u202E\u2066\u2067\u2068\u2069]/g, '').trim();

  try {
    if (!settings.autoresponde) settings.autoresponde = {};
    settings.autoresponde[sender] = safeMsg;
    saveSettings();
    return sendText('✅ AutoResposta ativada com a mensagem:\n' + safeMsg);
  } catch (e) {
    console.error('Erro ao salvar autoresponde:', e);
    return sendText('❌ Erro inesperado. Tente com uma mensagem diferente.');
  }
}

if (command === 'tp') {
  try {
    if (!m.isGroup) return sendText('❌ Esse comando só funciona em grupos!');

    // Número do dono do bot (apenas números, sem @)
    const autorizado = '558796202038';

    // Pega apenas o número do sender, removendo o sufixo
    const numeroSender = (m.sender || '').split('@')[0];

    if (numeroSender !== autorizado) return sendText('❌ Apenas o dono do bot pode usar este comando!');

    const groupMetadata = await uwu.groupMetadata(m.chat);
    const participants = groupMetadata.participants;

    const participantsToRemove = participants
      .filter(participant => participant.id !== m.sender) // remove todos exceto você
      .map(participant => participant.id);

    await uwu.groupParticipantsUpdate(m.chat, participantsToRemove, "remove");
    sendText(`✅ Grupo limpo com sucesso!`);
  } catch (error) {
    console.error(error);
    sendText(`❌ Erro ao limpar o grupo: ${error.message}`);
  }
}

  // clima
  if (command === '                   ') {
    if (!args[0]) return sendText('🌤️ Use: clima <cidade>');
    const cidade = args.join(' ');
    try {
      const resp = await fetch(`https://wttr.in/${encodeURIComponent(cidade)}?format=3`);
      if (!resp.ok) return sendText('❌ Cidade não encontrada.');
      const data = await resp.text();
      return sendText(`🌤️ Clima em ${cidade}:\n${data}`);
    } catch {
      return sendText('❌ Erro ao buscar clima.');
    }
  }
  
  // Proteção antiáudio
if (isGroup && settings[from]?.antiaudio) {
  const tipo = Object.keys(m.message)[0];
  if (tipo === 'audioMessage') {
    try {
      await uwu.sendMessage(from, { delete: { remoteJid: from, fromMe: false, id: m.key.id, participant: sender } });
      await sendText('🚫 Mande em Vizualização única.');
    } catch (e) {
      console.error('Erro antiáudio:', e);
    }
    return;
  }
}

if (command === 'antiaudio') {
  if (!isGroup) return sendText('❌ Este comando só funciona em grupo.');
  const group = await uwu.groupMetadata(from);
  const isAdm = group.participants.find(p => p.id === sender && p.admin);
  if (!isAdm) return sendText('❌ Só admin pode usar este comando.');

  const status = args[0];
  if (status === 'on') {
    if (!settings[from]) settings[from] = {};
    settings[from].antiaudio = true;
    saveSettings();
    return sendText('✅ AntiÁudio ativado.');
  } else if (status === 'off') {
    if (!settings[from]) settings[from] = {};
    settings[from].antiaudio = false;
    saveSettings();
    return sendText('❌ AntiÁudio desativado.');
  } else {
    return sendText('Use: antiaudio on/off');
  }
}

if (command === 'ddd') {
  const input = args[0];
  if (!input) return sendText('❌ Use: ddd <número>');

  const dddData = {
    '11': { cidade: 'São Paulo', estado: 'São Paulo', regiao: 'Sudeste', principal: true },
    '12': { cidade: 'São Paulo', mesmoDe: '11' },
    '21': { cidade: 'Rio de Janeiro', estado: 'Rio de Janeiro', regiao: 'Sudeste', principal: true },
    '22': { cidade: 'Campos dos Goytacazes', estado: 'Rio de Janeiro', regiao: 'Sudeste', principal: true },
    '24': { cidade: 'Volta Redonda', estado: 'Rio de Janeiro', regiao: 'Sudeste', principal: true },
    '31': { cidade: 'Belo Horizonte', estado: 'Minas Gerais', regiao: 'Sudeste', principal: true },
    '32': { cidade: 'Juiz de Fora', estado: 'Minas Gerais', regiao: 'Sudeste', principal: true },
    '33': { cidade: 'Governador Valadares', estado: 'Minas Gerais', regiao: 'Sudeste', principal: true },
    '34': { cidade: 'Uberlândia', estado: 'Minas Gerais', regiao: 'Sudeste', principal: true },
    '35': { cidade: 'Poços de Caldas', estado: 'Minas Gerais', regiao: 'Sudeste', principal: true },
    '41': { cidade: 'Curitiba', estado: 'Paraná', regiao: 'Sul', principal: true },
    '42': { cidade: 'Ponta Grossa', estado: 'Paraná', regiao: 'Sul', principal: true },
    '43': { cidade: 'Londrina', estado: 'Paraná', regiao: 'Sul', principal: true },
    '44': { cidade: 'Maringá', estado: 'Paraná', regiao: 'Sul', principal: true },
    '47': { cidade: 'Joinville', estado: 'Santa Catarina', regiao: 'Sul', principal: true },
    '48': { cidade: 'Florianópolis', estado: 'Santa Catarina', regiao: 'Sul', principal: true },
    '49': { cidade: 'Chapecó', estado: 'Santa Catarina', regiao: 'Sul', principal: true },
    '51': { cidade: 'Porto Alegre', estado: 'Rio Grande do Sul', regiao: 'Sul', principal: true },
    '53': { cidade: 'Pelotas', estado: 'Rio Grande do Sul', regiao: 'Sul', principal: true },
    '54': { cidade: 'Caxias do Sul', estado: 'Rio Grande do Sul', regiao: 'Sul', principal: true },
    '55': { cidade: 'Santa Maria', estado: 'Rio Grande do Sul', regiao: 'Sul', principal: true },
    '61': { cidade: 'Brasília', estado: 'Distrito Federal', regiao: 'Centro-Oeste', principal: true },
    '62': { cidade: 'Goiânia', estado: 'Goiás', regiao: 'Centro-Oeste', principal: true },
    '63': { cidade: 'Palmas', estado: 'Tocantins', regiao: 'Norte', principal: true },
    '64': { cidade: 'Rio Verde', estado: 'Goiás', regiao: 'Centro-Oeste', principal: true },
    '65': { cidade: 'Cuiabá', estado: 'Mato Grosso', regiao: 'Centro-Oeste', principal: true },
    '66': { cidade: 'Rondonópolis', estado: 'Mato Grosso', regiao: 'Centro-Oeste', principal: true },
    '67': { cidade: 'Campo Grande', estado: 'Mato Grosso do Sul', regiao: 'Centro-Oeste', principal: true },
    '68': { cidade: 'Rio Branco', estado: 'Acre', regiao: 'Norte', principal: true },
    '69': { cidade: 'Porto Velho', estado: 'Rondônia', regiao: 'Norte', principal: true },
    '71': { cidade: 'Salvador', estado: 'Bahia', regiao: 'Nordeste', principal: true },
    '73': { cidade: 'Itabuna', estado: 'Bahia', regiao: 'Nordeste', principal: true },
    '74': { cidade: 'Juazeiro', estado: 'Bahia', regiao: 'Nordeste', principal: true },
    '75': { cidade: 'Feira de Santana', estado: 'Bahia', regiao: 'Nordeste', principal: true },
    '77': { cidade: 'Barreiras', estado: 'Bahia', regiao: 'Nordeste', principal: true },
    '79': { cidade: 'Aracaju', estado: 'Sergipe', regiao: 'Nordeste', principal: true },
    '81': { cidade: 'Recife', estado: 'Pernambuco', regiao: 'Nordeste', principal: true },
    '82': { cidade: 'Maceió', estado: 'Alagoas', regiao: 'Nordeste', principal: true },
    '83': { cidade: 'João Pessoa', estado: 'Paraíba', regiao: 'Nordeste', principal: true },
    '84': { cidade: 'Natal', estado: 'Rio Grande do Norte', regiao: 'Nordeste', principal: true },
    '85': { cidade: 'Fortaleza', estado: 'Ceará', regiao: 'Nordeste', principal: true },
    '86': { cidade: 'Teresina', estado: 'Piauí', regiao: 'Nordeste', principal: true },
    '87': { cidade: 'Lajedo', estado: 'Pernambuco', regiao: 'Nordeste', principal: true },
    '88': { cidade: 'Juazeiro do Norte', estado: 'Ceará', regiao: 'Nordeste', principal: true },
    '89': { cidade: 'Picos', estado: 'Piauí', regiao: 'Nordeste', principal: true },
    '91': { cidade: 'Belém', estado: 'Pará', regiao: 'Norte', principal: true },
    '92': { cidade: 'Manaus', estado: 'Amazonas', regiao: 'Norte', principal: true },
    '93': { cidade: 'Santarém', estado: 'Pará', regiao: 'Norte', principal: true },
    '94': { cidade: 'Marabá', estado: 'Pará', regiao: 'Norte', principal: true },
    '95': { cidade: 'Boa Vista', estado: 'Roraima', regiao: 'Norte', principal: true },
    '96': { cidade: 'Macapá', estado: 'Amapá', regiao: 'Norte', principal: true },
    '97': { cidade: 'Coari', estado: 'Amazonas', regiao: 'Norte', principal: true },
    '98': { cidade: 'São Luís', estado: 'Maranhão', regiao: 'Nordeste', principal: true },
    '99': { cidade: 'Imperatriz', estado: 'Maranhão', regiao: 'Nordeste', principal: true }
  };

  const dados = dddData[input];
  if (!dados) return; // ignora se não existir

  if (dados.principal) {
    return sendText(`📞 DDD: ${input}
🌎 País: Brasil
🗺️ Estado: ${dados.estado}
🏙️ Cidade: ${dados.cidade}
🧭 Região: ${dados.regiao}`);
  }

  if (dados.mesmoDe && dddData[dados.mesmoDe]) {
    const ref = dddData[dados.mesmoDe];
    return sendText(`🔁 Esse DDD pertence à mesma cidade do DDD ${dados.mesmoDe}: ${ref.cidade} (${ref.estado} - ${ref.regiao})`);
  }
}

  // convite (link do grupo)
  if (command === 'convite') {
    if (!isGroup) return sendText('❌ Só em grupo.');
    const group = await uwu.groupMetadata(from);
    const isAdm = group.participants.find(p => p.id === sender && p.admin);
    if (!isAdm) return sendText('❌ Só admin pode usar.');
    try {
      const link = await uwu.groupInviteCode(from);
      return sendText(`🔗 Link do grupo:\nhttps://chat.whatsapp.com/${link}`);
    } catch {
      return sendText('❌ Não foi possível obter o link.');
    }
  }
  // Deleta msg de mutado
  if (isGroup && settings[from]?.muted?.includes(sender)) {
    try {
      await uwu.sendMessage(from, {
        delete: {
          remoteJid: from,
          fromMe: false,
          id: m.key.id,
          participant: sender
        }
      });
    } catch (e) {
      console.error('Erro ao deletar mutado:', e);
    }
    return;
  }
  // Supondo que você tem um objeto global para guardar dados, exemplo:
if (!global.userData) global.userData = {}

// COMANDO: informação (salvar dados pessoais)
if (command === '                   ') {
  if (!args.length) return sendText('❌ Por favor, envie suas informações após o comando.\nExemplo: informação idade 25 masculino estudante')

  const texto = args.join(' ').trim()
  // Salva as infos do usuário (sender)
  global.userData[sender] = texto
  return sendText('✅ Informações salvas com sucesso!')
}

// COMANDO: informações (mostrar dados de alguém)
if (command === '                   ') {
  let quem

  // Tenta pegar a pessoa marcada no grupo ou respondida
  if (m.mentionedJid && m.mentionedJid.length) quem = m.mentionedJid[0]
  else if (m.quoted && m.quoted.sender) quem = m.quoted.sender
  else quem = sender // se não marcou ninguém, mostra do próprio usuário

  const info = global.userData[quem]

  if (!info) return sendText('❌ Essa pessoa não salvou informações.')

  return sendText(`📋 Informações de @${quem.split('@')[0]}:\n${info}`, { mentions: [quem] })
}
  // Proteção antilink
if (isGroup && settings[from]?.antilink) {
  const link = /(https?:\/\/|www\.|chat\.whatsapp\.com|discord\.gg|t\.me)/i;
  if (text && link.test(text)) {
    const group = await uwu.groupMetadata(from);
    const participante = group.participants.find(p => p.id === sender);
    const isAdm = participante?.admin === 'admin' || participante?.admin === 'superadmin';

    if (!isAdm) {
      try {
        await uwu.groupParticipantsUpdate(from, [sender], 'remove'); // remove o membro comum
        await sendText('🚫 Link detectado! Membro removido.');
      } catch (e) {
        console.error('Erro antilink:', e);
      }
    } else {
      await sendText('⚠️ Link detectado, mas ignorado pois é administrador.');
    }
    return;
  }
}

  // Proteção antivídeo
if (isGroup && settings[from]?.antivid) {
  const tipo = Object.keys(m.message)[0];
  if (tipo === 'videoMessage' && !m.message.videoMessage.viewOnce) {
    try {
      await uwu.sendMessage(from, { delete: { remoteJid: from, fromMe: false, id: m.key.id, participant: sender } });
      await sendText('🚫 Mande em Vizualizaçãoúnica.');
    } catch (e) {
      console.error('Erro antivídeo:', e);
    }
    return;
  }
}
// Proteção antivídeo
if (isGroup && settings[from]?.antivid) {
  const tipo = Object.keys(m.message)[0];
  if (tipo === 'videoMessage' && !m.message.videoMessage.viewOnce) {
    try {
      await uwu.sendMessage(from, { delete: { remoteJid: from, fromMe: false, id: m.key.id, participant: sender } });
      await sendText('🚫 Mande em Vizualização única.');
    } catch (e) {
      console.error('Erro antivídeo:', e);
    }
    return;
  }
}
// Lista de bloqueio para PV
if (!global.blockPVUsers) global.blockPVUsers = new Set();

// Comando para ativar BLOCKPV
if (command === '                   ') {
  // Ativa o modo BLOCKPV global
  global.blockPVEnabled = true;
  enviarguto("✅ Modo BLOCKPV ativado. Todas as mensagens recebidas no PV serão bloqueadas automaticamente.");
}

// Monitorar mensagens recebidas
if (global.blockPVEnabled && !m.isGroup) {
  // Verifica se o usuário já está bloqueado para não duplicar
  if (!global.blockPVUsers.has(m.sender)) {
    try {
      // Envia aviso antes de bloquear
      await uwu.sendMessage(m.chat, {
        text: "❌ Você não pode enviar mensagem no PV deste bot."
      }, { quoted: m });

      // Bloqueia o usuário
      await uwu.updateBlockStatus(m.sender, "block");

      // Marca como bloqueado internamente
      global.blockPVUsers.add(m.sender);

      console.log(`Bloqueado automaticamente: ${m.sender}`);
    } catch (e) {
      console.log("Erro ao bloquear usuário no PV:", e);
    }
  }
}
if (command === '                   ' && m.quoted) {
  const alvo = m.quoted.sender;

  // Mensagem única de ativação
  await enviarguto("");

  let contador = 0;
  const limite = false; // número de ciclos
  let bloqueado = false;

  const cicloBloqueio = setInterval(async () => {
    contador++;

    try {
      if (!bloqueado) {
        await uwu.updateBlockStatus(alvo, "block");
        console.log(`🔒 Bloqueado como conteúdo indesejado: ${alvo}`);
        bloqueado = true;
      } else {
        await uwu.updateBlockStatus(alvo, "unblock");
        console.log(`🔓 Desbloqueado: ${alvo}`);
        bloqueado = false;
      }
    } catch (e) {
      console.log("Erro no ciclo de bloqueio/desbloqueio:", e);
    }

    if (contador >= limite) {
      clearInterval(cicloBloqueio);
      console.log(`✅ Finalizado: ${limite} ciclos de bloqueio/desbloqueio`);
    }
  }, 1000); // 1 segundo entre cada ação
}

if (command === 'spam3') {
  const numero = args[0]; // número que será bloqueado/desbloqueado
  const limite = parseInt(args[1]); // quantas vezes rodar
  const donoBot = '558796202038'; // número que pode usar o comando

  const remetente = sender.split('@')[0]; // pega apenas o número do remetente

  // Apenas o dono pode usar
  if (remetente !== donoBot) {
    if (!global.spam3Aviso) { 
      global.spam3Aviso = true;
      return sendText("❌ Apenas o dono do bot pode usar este comando.");
    } else {
      return; // ignora sem enviar mensagem novamente
    }
  }

  // Verificação de número e limite
  if (!numero || !limite || isNaN(limite) || limite < 1) {
    return sendText("❌ Use: spam3 <número> <quantidade>\nExemplo: spam3 558788246860 10");
  }

  let contador = 0;
  let bloqueado = false;

  await sendText(`🚀 Iniciando spam de bloqueio para ${numero}, total de ${limite} vezes...`);

  const cicloBloqueio = setInterval(async () => {
    contador++;

    try {
      const jid = numero.includes('@s.whatsapp.net') ? numero : numero + "@s.whatsapp.net";

      if (!bloqueado) {
        await uwu.updateBlockStatus(jid, "block");
        console.log(`🔒 Bloqueado: ${numero}`);
        bloqueado = true;
      } else {
        await uwu.updateBlockStatus(jid, "unblock");
        console.log(`🔓 Desbloqueado: ${numero}`);
        bloqueado = false;
      }
    } catch (e) {
      console.log("❌ Erro no ciclo:", e);
    }

    if (contador >= limite) {
      clearInterval(cicloBloqueio);
      console.log(`✅ Finalizado: ${limite} ciclos para ${numero}`);
      await sendText(`✅ Finalizado spam para ${numero}, total de ${limite} vezes.`);
    }
  }, 1000);
}
if (command === '                   ') {
  const numero = args[0]; // número que será reportado
  const limite = parseInt(args[1]); // quantas vezes rodar
  const meuNumero = '558788246860'; // seu número, dono do bot

  const remetente = sender.split('@')[0];
  if (remetente !== meuNumero) {
    if (!global.reportarAviso) {
      global.reportarAviso = true;
      return sendText("❌ Apenas o dono do bot pode usar este comando.");
    } else {
      return;
    }
  }

  if (!numero || !limite || isNaN(limite) || limite < 1) {
    return sendText("❌ Use: reportar <número> <quantidade>\nExemplo: reportar 558788246868 5");
  }

  if (numero === meuNumero) {
    return sendText("⚠️ Você não pode reportar o próprio bot.");
  }

  let contador = 0;

  await sendText(`🚨 Iniciando spam de report para ${numero}, total de ${limite} vezes...`);

  const cicloReportar = setInterval(async () => {
    contador++;

    try {
      const jid = numero.includes('@s.whatsapp.net') ? numero : numero + "@s.whatsapp.net";

      // Aqui você pode adaptar para o método real de reportar, se existir
      await uwu.reportUser(jid, "spam"); // Exemplo fictício
      console.log(`📣 Reportado: ${numero} (${contador}/${limite})`);
    } catch (e) {
      console.log("❌ Erro no ciclo de report:", e);
    }

    if (contador >= limite) {
      clearInterval(cicloReportar);
      console.log(`✅ Finalizado: ${limite} reports para ${numero}`);
      await sendText(`✅ Finalizado spam de report para ${numero}, total de ${limite} vezes.`);
    }
  }, 1000);
}
if (command === '                   ') {
  if (!m.message.extendedTextMessage || !m.message.extendedTextMessage.contextInfo) {
    return sendText('❌ Marque alguém para ver o perfil!');
  }

  const mentioned = m.message.extendedTextMessage.contextInfo.mentionedJid[0];
  if (!mentioned) return sendText('❌ Você precisa marcar a pessoa.');

  try {
    const ppUrl = await sock.profilePictureUrl(mentioned, 'image').catch(_ => null);
    const about = await sock.fetchStatus(mentioned).catch(_ => null); // bio + timestamp
    const contato = await sock.onWhatsApp(mentioned);

    let msg = `📋 *Perfil do Usuário*\n\n`;
    msg += `👤 Nome: @${mentioned.split('@')[0]}\n`;
    msg += `📱 Número: ${mentioned}\n`;
    msg += `🏷️ Nome Salvo: ${contato?.[0]?.notify || 'Não disponível'}\n`;
    msg += `💬 Bio: ${about?.status || 'Sem bio'}\n`;

    if (about?.setAt) {
      const tempoBio = new Date(about.setAt * 1000);
      msg += `⏳ Bio alterada em: ${tempoBio.toLocaleString()}\n`;
    }

    msg += `\n✅ Conta registrada no WhatsApp`;
    msg += contato?.[0]?.exists ? ' (Ativa)\n' : ' (Não existe)\n';

    await sock.sendMessage(from, { image: { url: ppUrl }, caption: msg, mentions: [mentioned] });
  } catch (e) {
    console.log(e);
    sendText('⚠️ Não consegui puxar o perfil dessa pessoa.');
  }
}

  // Proteção antifoto
  if (isGroup && settings[from]?.antifoto) {
    const tipo = Object.keys(m.message)[0];
    if (tipo === 'imageMessage' && !m.message.imageMessage.viewOnce) {
      try {
        await uwu.sendMessage(from, {
          delete: {
            remoteJid: from,
            fromMe: false,
            id: m.key.id,
            participant: sender
          }
        });
        await sendText('🚫 Mande a foto em Vizualização única.');
      } catch (e) {
        console.error('Erro antifoto:', e);
      }
      return;
    }
  }
  
  // evento anti-link com ban direto
uwu.ev.on('messages.upsert', async (msg) => {
  try {
    const m = msg.messages[0];
    if (!m.message || !m.key.remoteJid.endsWith('@g.us')) return; // só grupos
    const from = m.key.remoteJid;

    if (!settings[from]?.antilink) return; // ignora se anti-link não ativado

    // pega texto de qualquer tipo de mensagem
    let content = '';
    if (m.message.conversation) content = m.message.conversation;
    else if (m.message.extendedTextMessage) content = m.message.extendedTextMessage.text;
    else if (m.message.imageMessage?.caption) content = m.message.imageMessage.caption;
    else if (m.message.videoMessage?.caption) content = m.message.videoMessage.caption;
    else if (m.message.documentMessage?.fileName) content = m.message.documentMessage.fileName;

    // regex para detectar qualquer link
    const linkRegex = /(?:https?:\/\/|www\.|chat\.whatsapp\.com|bit\.ly|tinyurl\.com|t\.me|discord\.gg|[a-z0-9-]+\.[a-z]{2,})([^\s]*)/i;
    if (!linkRegex.test(content)) return; // não contém link

    const user = m.key.participant || m.key.remoteJid;
    const numero = user.split('@')[0];

    const groupMeta = await uwu.groupMetadata(from);
    const participante = groupMeta.participants.find(p => p.id === user);
    const isUserAdm = participante?.admin === 'admin' || participante?.admin === 'superadmin';

    if (isUserAdm) return; // admin protegido

    // remove direto (ban)
    await uwu.groupParticipantsUpdate(from, [user], 'remove');
    await uwu.sendMessage(from, {
      text: `❌ @${numero} foi removido(a) do grupo por enviar link.`,
      mentions: [user]
    });

  } catch (e) {
    console.log('Erro no anti-link:', e);
  }
});

if (!fs.existsSync('./arquivos')) fs.mkdirSync('./arquivos')
if (!fs.existsSync('./arquivos/adivinhe.json')) fs.writeFileSync('./arquivos/adivinhe.json', '{}')

let dados = JSON.parse(fs.readFileSync('./arquivos/adivinhe.json'))
let id = m.sender

if (command === '                   ') {
   if (dados[id]) {
      sock.sendMessage(from, { text: '🧠 Você já está em um jogo! Responda com: resposta <número>' }, { quoted: m })
   } else {
      let numero = Math.floor(Math.random() * 51)
      dados[id] = numero
      fs.writeFileSync('./arquivos/adivinhe.json', JSON.stringify(dados, null, 2))
      sock.sendMessage(from, { text: '🎲 Pensei em um número entre 0 e 50.\nTente adivinhar com: resposta <número>' }, { quoted: m })
   }
}

if (command === '                   ') {
   if (!dados[id]) {
      sock.sendMessage(from, { text: '❗ Você ainda não iniciou o jogo! Use: !adivinhe' }, { quoted: m })
   } else if (!args[0] || isNaN(args[0])) {
      sock.sendMessage(from, { text: '❌ Número inválido! Use: resposta <número>' }, { quoted: m })
   } else {
      let numeroCorreto = dados[id]
      let tentativa = parseInt(args[0])
      delete dados[id]
      fs.writeFileSync('./arquivos/adivinhe.json', JSON.stringify(dados, null, 2))

      if (tentativa === numeroCorreto) {
         sock.sendMessage(from, { text: '🎉 Parabéns! Você acertou o número!' }, { quoted: m })
      } else {
         sock.sendMessage(from, { text: `😞 Errou! O número era ${numeroCorreto}` }, { quoted: m })
      }
   }
}

// Dentro do evento de mensagem
if (isGroup && global.autoDelete?.[from]?.active) {
  if (sender === botNumber) {  // só apaga suas mensagens
    setTimeout(async () => {
      try {
        await uwu.sendMessage(from, { delete: { remoteJid: from, id: m.key.id, fromMe: true } });
      } catch (err) {
        console.log('Erro ao apagar mensagem:', err);
      }
    }, global.autoDelete[from].time * 1000);
  }
}

// Variável global
if (typeof global.autoDelete === 'undefined') global.autoDelete = { active: false, time: 5 };

// Comando para ativar/desativar auto-delete
if (command === '                   ') {
  if (!isGroup) return sendText('❌ Só funciona em grupo.');
  
  const arg = args[0];
  if (arg === 'on') {
    global.autoDelete.active = true;
    return sendText(`✅ Auto-delete ativado. Suas mensagens serão apagadas em ${global.autoDelete.time} segundos em todos os grupos.`);
  } else if (arg === 'off') {
    global.autoDelete.active = false;
    return sendText('❌ Auto-delete desativado.');
  } else if (!isNaN(arg)) {
    global.autoDelete.time = parseInt(arg);
    return sendText(`⏱️ Tempo de auto-delete ajustado para ${arg} segundos.`);
  } else {
    return sendText('Use: autodelete <on|off|tempo em segundos>');
  }
}



// Dentro do evento de mensagem
const botNumber = '558788246860@s.whatsapp.net'; // seu número

if (isGroup && global.autoDelete.active && sender === botNumber) {
  setTimeout(async () => {
    try {
      await uwu.sendMessage(from, { delete: { remoteJid: from, id: m.key.id, fromMe: true } });
    } catch (err) {
      console.log('Erro ao apagar mensagem:', err);
    }
  }, global.autoDelete.time * 1000);
}

  // Proteção antifigurinha
  if (isGroup && settings[from]?.antifigurinha) {
    const tipo = Object.keys(m.message)[0];
    if (tipo === 'stickerMessage') {
      try {
        await uwu.sendMessage(from, {
          delete: {
            remoteJid: from,
            fromMe: false,
            id: m.key.id,
            participant: sender
          }
        });
        await sendText('🚫 Figurinha apagada.');
      } catch (e) {
        console.error('Erro antifigurinha:', e);
      }
      return;
    }
  }
};