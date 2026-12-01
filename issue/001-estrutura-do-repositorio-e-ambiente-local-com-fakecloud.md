# [001] Estrutura do repositório e ambiente local com FakeCloud

> **Estado atual:** `backend/` já existe e está validado (API, Lambda, testes e `backend/README.md`). O que esta Issue ainda precisa entregar é a estrutura de infra (`infra/`, `tests/` fora de `backend/`, `scripts/`, `Makefile`) e o compose do FakeCloud.

## Objetivo

Ao concluir esta Issue, deverá ser possível:

- [ ] O repositório Nimbus tem estrutura de pastas definida (`infra/`, `backend/`, `tests/`, `docs/`, `scripts/`, `issue/`).
- [ ] O FakeCloud sobe e derruba com um único comando documentado.
- [ ] As versões de Terraform e demais ferramentas estão fixadas.

## Contexto

- Base de todas as outras Issues: sem estrutura e ambiente reproduzível, o restante vira trabalho manual.
- O Nimbus é um projeto local: toda a infraestrutura roda contra o FakeCloud, sem conta AWS. O backend já está em `backend/` e consome os recursos que esta Issue e as seguintes criam.
- Não haverá uso nem validação em AWS real. O que o emulador não aplica fica registrado como limitação aceita em `docs/limitations.md`, não como pendência.
- Ferramentas: Docker (ou o método de execução indicado na documentação do FakeCloud), Terraform, Make ou scripts shell.
- Decisão a respeitar: nada de infraestrutura criada manualmente; tudo reproduzível por código e scripts.

## Pré-requisitos

- [ ] Docker instalado e funcionando.
- [ ] Terraform instalado.
- [ ] Git inicializado e repositório remoto criado.

## Tarefas

### 1. Preparação

- [ ] Completar a árvore de diretórios do projeto: `infra/` (com `modules/` e `envs/`), `tests/` (fora de `backend/`), `scripts/` e `issue/`. `backend/`, `docs/` e `backend/README.md` já existem.
- [ ] Criar `docs/limitations.md` com a matriz "controle × o FakeCloud aplica? × decisão" (implementado, apenas configuração ou fora de escopo).
- [ ] Fixar a versão do Terraform em um arquivo que a ferramenta e quem clonar o projeto leiam (ex.: `.terraform-version` ou `required_version`).

### 2. Implementação

- [ ] Escrever o `docker-compose.yml` que sobe o FakeCloud, definindo: imagem, porta publicada só em `localhost`, variáveis de ambiente e se o estado local persiste entre execuções.
- [ ] Criar o `Makefile` com os alvos `up`, `down`, `status` e `logs`, cada um chamando o compose ou um script correspondente.
- [ ] Escrever o `.gitignore` cobrindo: state e cache do Terraform, arquivos `.env` e `.tfvars` reais, `plan.out`, pacotes de build da Lambda e dados locais do FakeCloud.
- [ ] Escrever o `.env.example` listando o nome de toda variável que o projeto lê (endpoint, região, ambiente, credenciais fictícias), sem nenhum valor real.
- [ ] Revisar `backend/README.md` (já existente) para confirmar que descreve endpoint, variáveis e nomes de recursos que o backend recebe do ambiente, apontando para a Issue 013 e `docs/backend-contract.md`.

### 3. Segurança e boas práticas

- [ ] Publicar a porta do FakeCloud apenas em `localhost`.
- [ ] Usar só credenciais fictícias e descartáveis no `.env.example`.
- [ ] Registrar no `docs/limitations.md` que não há validação em AWS real.

### 4. Testes e automação

- [ ] Escrever `scripts/wait-ready.sh`, que tenta o endpoint do FakeCloud em intervalos e falha após um tempo limite (será reaproveitado no CI).

## Entrega

Artefatos que deverão existir ao final da Issue:

- `docker-compose.yml`
- `Makefile`
- `.gitignore`, `.env.example`
- `docs/limitations.md`
- Estrutura de pastas versionada

## Definition of Done

Este é o único ponto de verificação da Issue.

- [ ] `make up` sobe o ambiente e `make down && make up` o recria limpo.
- [ ] Estrutura de pastas versionada.
- [ ] Limitações do FakeCloud listadas em `docs/limitations.md`, com a decisão para cada uma.
- [ ] Nenhuma credencial ou informação sensível versionada.
- [ ] Nada depende de alteração manual não documentada.
- [ ] Evidências principais (outputs, prints ou logs) guardadas no PR ou em `docs/`.
- [ ] A Issue pode ser encerrada sem pendências técnicas.
