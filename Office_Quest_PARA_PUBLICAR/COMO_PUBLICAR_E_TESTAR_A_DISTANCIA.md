# Publicar o Office Quest e acompanhar 2 alunos a distância

Guia prático, do zero ao link funcionando — e com o progresso de cada aluno chegando na sua planilha.

---

## Resumo em uma frase

O curso é um site estático (um único arquivo HTML). Você publica esse arquivo em um endereço público (5 min no GitHub Pages), cria uma planilha do Google que recebe os dados (10 min) e manda um **link de convite** para cada aluno. A cada marcação que o aluno faz, o app envia o progresso para a sua planilha.

```
   aluno abre o link  ->  joga o curso  ->  app do aluno  --POST-->  planilha do Google  -->  seu painel
```

---

## O que existe hoje (e o que cada opção resolve)

| Opção | Link para o aluno | Progresso centralizado | Esforço |
|---|---|---|---|
| **A. GitHub Pages + Google Sheets** (recomendado) | sim | sim, automático | ~20 min, uma vez |
| B. Netlify Drop (sem conta para testar) | sim | sim, automático | ~10 min |
| C. Google Drive (arquivo compartilhado) | sim (link de arquivo) | não — o aluno devolve o arquivo `.json` | ~5 min |
| D. Sem publicar nada | não | aluno manda print ou resumo copiado | 0 min |

As três primeiras usam o mesmo app. A diferença é só onde ele fica hospedado.

---

## Passo 1 — Criar a planilha que recebe o progresso (10 min)

1. Abra <https://sheets.new> e renomeie para **Office Quest — Turma**.
2. Menu **Extensões → Apps Script**.
3. Apague o código que aparece e cole todo o conteúdo de **`app/materiais/planilha_professor.gs`** (está no kit).
4. **Salvar** (Ctrl+S).
5. Clique em **Implantar → Nova implantação**:
   - tipo: **App da Web**
   - *Executar como*: **Eu**
   - *Quem pode acessar*: **Qualquer pessoa**
6. Autorize (vai aparecer "Google não verificou este app" → **Avançado → Acessar**). É o seu próprio script.
7. Copie o endereço que termina em **`/exec`**. Guarde.
8. Volte na planilha e **recarregue a página**: aparece o menu **Office Quest**.
   - **Office Quest → 1. Configurar endereço do app** → cole o `/exec` e, depois, o endereço público do app (do Passo 2).
   - **Office Quest → 2. Gerar links de convite** → cole os nomes (um por linha) e o token `TURMA1`.
     Ele cria a aba **Links** com o link pronto de cada aluno.

> Teste rápido: abra o endereço `/exec` no navegador. Deve aparecer `{"ok":true,"app":"Office Quest",...}`.

---

## Passo 2 — Publicar o app na internet (5 min, GitHub Pages)

1. Crie uma conta gratuita em <https://github.com> (se ainda não tem).
2. **New repository** → nome `office-quest` → **Public** → *Create repository*.
3. Na página do repositório: **Add file → Upload files**. Envie **`Office_Quest_App_Completo.html`** (está na raiz do kit).
4. **Rename** o arquivo para **`index.html`** (ícone de lápis). Confirme.
5. **Settings → Pages** → *Source*: **Deploy from a branch** → *Branch*: `main` / `/ (root)` → **Save**.
6. Espere 1–2 minutos. Seu endereço fica:
   `https://SEU-USUARIO.github.io/office-quest/`
7. Abra no celular também, para conferir.

> Alternativa sem conta: <https://app.netlify.com/drop> — arraste o arquivo e receba um link na hora (o link é aleatório, mas funciona igual).

---

## Passo 3 — Gerar e enviar os links de convite (2 min)

Duas formas — use a que preferir:

**3a. Pela planilha:** menu **Office Quest → 2. Gerar links de convite**, escreva os nomes e o token. Copie a coluna **B** da aba *Links*.

**3b. Pelo próprio app:** abra o link publicado → **Turma** → **Sou o professor** → preencha:
- *Endereço do app da Web*: o `/exec` do Passo 1
- *Endereço público deste app*: o link do Passo 2 (terminando em `/`)
- *Token da turma*: `TURMA1`
- *Alunos*: um nome por linha → **Gerar links de convite** → **Copiar todos**

Cada link é assim:

```
https://SEU-USUARIO.github.io/office-quest/?c=eyJuIjoiQW5hIFNvdXphIiwidCI6IlRVUk1BMSIsInciOiJodHRwczovL3NjcmlwdC5nb29nbGUuY29tLy4uLiJ9
```

O código depois de `?c=` já carrega **nome do aluno + turma + endereço da planilha**. O aluno só clica.

Mande por WhatsApp/Telegram/e-mail, uma mensagem curta:

> Oi, Ana! Segue o curso de Office que a gente vai testar: [link]. São 15 fases de 2h, no seu ritmo. Funciona no celular e no computador, e salva o progresso sozinho. Qualquer dúvida, me chama.

---

## Passo 4 — Acompanhar (todos os dias, 2 min)

**Na planilha** (aba *Alunos*) você vê, por aluno: fases-dia concluídas, % do curso, XP, nível, revisão do Dia 7, prova final e **situação** (EM DIA / PARADO / CONCLUÍDO).
A aba *Progresso* guarda o histórico completo (uma linha por envio), com as fases concluídas e o último texto do Diário de Bordo.

**No app (painel visual):** abra o link publicado → **Turma** → **Sou o professor**:
1. **Importar resultado**: na planilha, menu **Office Quest → Baixar backup (JSON)**, baixe o arquivo e jogue no painel.
2. Você recebe a tabela da turma, os contadores (em dia / parados / concluíram) e **alertas do que vale conversa** ("Bruno sem enviar há 4 dias", "Carla ficou abaixo de 70% na prova").
3. Dá para **imprimir/salvar em PDF** e usar como evidência da testagem.

---

## O que exatamente é enviado (transparência)

```json
{
  "aluno": "Ana Souza", "token": "TURMA1", "quando": "2026-12-07T23:58:19Z",
  "xp": 1180, "nivel": "Analista", "progresso": 41, "diasConcluidos": 6,
  "badges": 9, "revisao": "24/25", "prova": "", "sequencia": 6,
  "dias": [{"dia":1,"pct":100,"ok":true,"passos":"8/8","check":"5/5","aula":true,"desafio":true,"quiz":"3/3"}, ...],
  "diario": [{"data":"dia01","dia":1,"aprendi":"...","travou":"...","revisar":"..."}]
}
```

- Enviado automaticamente a cada marcação (no máximo 1 envio a cada 8 segundos) e ao fechar a aba.
- Nada de senha, e-mail obrigatório ou dado sensível. O e-mail é opcional e só você preenche, se quiser.
- O progresso do aluno mora no navegador dele; a planilha é uma cópia de acompanhamento.
- Se o aluno quiser sair: **Turma → Sair da turma** (para de enviar; o progresso continua com ele).

---

## Plano B — Google Drive, sem GitHub e sem planilha

Serve quando você quer só "mandar o arquivo" e receber o resultado depois.

1. Suba `Office_Quest_App_Completo.html` no seu Google Drive.
2. Botão direito → **Compartilhar** → *Qualquer pessoa com o link* → **Copiar link**.
3. Envie o link para os 2 alunos (eles vão em **Baixar** e abrem com dois cliques).
4. Ao terminar, cada aluno faz: **Turma → Copiar resumo** (ou **Prêmios → Exportar progresso**, que gera um `.json`) e te manda no WhatsApp/e-mail.
5. Você abre o app, **Turma → Sou o professor → Importar resultado**, escolhe o `.json` e vê a situação de cada um.

> Limitação honesta: no Drive o progresso **não chega sozinho** — depende do aluno te devolver. Para acompanhar em tempo real, use os Passos 1–3.

---

## Teste de aceitação com os 2 alunos (roteiro de 1 página)

Envie junto com o link:

| Quando | O que pedir | O que você confere |
|---|---|---|
| Dia 1 | Abrir o link e fazer a **Fase 1** inteira (2h) | Apareceu o nome dele no envio? A fase 1 ficou 100%? |
| Dia 1 (fim) | Escrever no **Diário** e clicar **Enviar agora** | A linha chegou na aba *Progresso*? O texto do diário apareceu? |
| Dia 2 | Fechar o navegador e reabrir o link | O progresso continuou lá? (testa a persistência) |
| Dia 3 | Refazer o **teste do Dia 1** e marcar/desmarcar um passo | A nota mudou e o progresso não quebrou? |
| Dia 7 | Fazer a **revisão de 25 questões** | A situação muda para EM DIA? A nota da revisão aparece? |
| Dia 15 | Fazer a **prova final** e gerar o **certificado** | Saiu o PDF com o nome dele? 70% liberou o certificado? |

Perguntas para a entrevista de feedback (5 min no fim):
1. Em que momento você se sentiu perdido? (o que faltou na tela?)
2. O passo a passo deu para seguir sem professor? Onde precisou de ajuda externa?
3. O teste corrigido na hora ajudou? As explicações bastaram?
4. Voltou a algum dia anterior? Por quê?
5. O que faria você desistir no meio do caminho?

---

## Perguntas que vão aparecer

**"O aluno vê que está sendo monitorado?"** Sim, está escrito na tela **Turma** — é importante para a testagem ser ética. Ele pode desligar o envio automático ou sair da turma.

**"E se o aluno abrir o link antigo, sem convite?"** O app funciona normalmente, mas não envia nada. Basta abrir **Turma** e colar o código, ou usar o link certo.

**"O link do GitHub é público. Alguém pode achar?"** Pode, em tese. Se quiser fechar: no GitHub, repositório **Private** + GitHub Pages exige plano pago; alternativa gratuita é publicar no Netlify com senha (plano free permite *password protection* em sites de teste).

**"Posso trocar o conteúdo depois?"** Sim: edite os arquivos, rode `python3 src/gera_arquivo_unico.py` e suba o `Office_Quest_App_Completo.html` de novo (renomeando para `index.html`).

**"A planilha aguenta quantos alunos?"** Centenas, sem problema. Cada envio é uma linha; para turmas grandes, limpe a aba *Progresso* a cada mês (**Office Quest → Limpar registros**).
