# [013] Fluxo S3 → SQS → Lambda e integração com o backend

> **Estado atual:** o backend já está implementado em `backend/src/` (API) e `backend/lambda/` (consumidor), e `docs/backend-contract.md` já descreve o contrato seguido por ele. O que falta nesta Issue é provisionar a infra no FakeCloud (role do backend, `outputs.tf`, policy da fila) e validar o fluxo ponta a ponta. O backend publica na SQS diretamente após o upload; não depende de notificação nativa do S3.

## Objetivo

Ao concluir esta Issue, deverá ser possível:

- [ ] Upload no S3 dispara mensagem na SQS e processamento pela Lambda de ponta a ponta.
- [x] O contrato de integração com o backend está documentado em `docs/backend-contract.md` e seguido pelo código em `backend/`.

## Contexto

- Integra os componentes anteriores em um fluxo completo.
- Serviços: S3 (notificações), SQS, Lambda, DynamoDB.
- O backend já está em `backend/src/` e `backend/lambda/` (não em `backend/app/`); esta Issue define o que ele precisa da infra: variáveis de ambiente, endpoint do FakeCloud, nomes de recursos e permissões.
- Limitação: confirmar se o FakeCloud suporta notificações de S3 para SQS. O backend já envia a mensagem diretamente para a fila (alternativa adotada); se a infra trocar a origem, o formato da mensagem precisa ser adaptado.
- A role do backend ainda será definida aqui; o contrato já existe e a Issue 008 cuida apenas da role da Lambda.

## Pré-requisitos

- [ ] Issues 009 a 012 concluídas.

## Tarefas

### 1. Preparação

- [ ] Definir qual evento do S3 dispara o fluxo (ex.: criação de objeto em um prefixo) e como esse evento vira a mensagem consumida pela Lambda.

### 2. Implementação

- [ ] Configurar a notificação do bucket para a fila (ou o fluxo alternativo, se o FakeCloud não suportar).
- [ ] Ajustar a policy da fila para aceitar o bucket como origem, usando `aws:SourceArn` e `aws:SourceAccount`.
- [ ] Criar a role do backend e suas permissões mínimas (S3, SQS, DynamoDB), coerentes com o contrato.
- [ ] Expor em `outputs.tf` nome, ARN e URL de bucket, fila e tabela, para o backend e os testes consumirem; marcar como `sensitive` o que for necessário.
- [x] `docs/backend-contract.md` já escrito com: variáveis de ambiente, nomes e URLs de bucket, fila e tabela, endpoint do FakeCloud, permissões da role do backend, modelo de autenticação e formato de erro. Revisar ao criar a infra.

### 3. Segurança e boas práticas

- [ ] Restringir a policy da fila ao ARN do bucket.
- [ ] Conferir as permissões mínimas já listadas em `docs/backend-contract.md` ao criar a role do backend.
- [ ] Não criar IAM user nem access key para o backend.
- [ ] Usar `aws:SourceArn` e `aws:SourceAccount` para evitar confused deputy.

### 4. Testes e automação

- [ ] Executar e ampliar o teste ponta a ponta `backend/tests/integration/flow.test.ts`: hoje cobre S3 → SQS → Lambda, mas ainda não exerce o upload feito pela API (`POST /api/v1/admin/lessons/upload-video`).
- [ ] Escrever um teste estático que falha se a policy da fila aceitar principal não previsto.

## Entrega

Artefatos que deverão existir ao final da Issue:

- Configuração de integração (a criar)
- `outputs.tf` (a criar)
- `docs/backend-contract.md` (já escrito)
- Teste de integração em `backend/tests/integration/` (já presente; executar contra o FakeCloud)

## Definition of Done

Este é o único ponto de verificação da Issue.

- [ ] O teste ponta a ponta passa.
- [ ] Falha forçada chega à DLQ.
- [ ] `docs/backend-contract.md` cobre variáveis, endpoints, permissões, autenticação e erros.
- [ ] A role do backend tem apenas as permissões listadas.
- [ ] Nenhuma credencial ou informação sensível versionada.
- [ ] Nada depende de alteração manual não documentada.
- [ ] Evidências principais (outputs, prints ou logs) guardadas no PR ou em `docs/`.
- [ ] A Issue pode ser encerrada sem pendências técnicas.
