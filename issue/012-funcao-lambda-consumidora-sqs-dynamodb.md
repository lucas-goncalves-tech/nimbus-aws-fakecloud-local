# [012] Função Lambda consumidora (SQS → DynamoDB)

> **Estado atual:** o handler, o schema do evento, a idempotência e os testes unitários já estão em `backend/lambda/` e `backend/tests/`. Falta empacotar/publicar a Lambda via Terraform (módulo `modules/compute`) e validar o comportamento contra o FakeCloud. O teste de integração existente cobre S3 → SQS → Lambda, mas ainda não o upload pela API.

## Objetivo

Ao concluir esta Issue, deverá ser possível:

- [ ] Uma Lambda consome mensagens da fila e grava o resultado no DynamoDB.

## Contexto

- Primeiro componente de código de aplicação do projeto, executando no FakeCloud.
- Serviços: Lambda, SQS, DynamoDB, CloudWatch Logs.
- Decisão: handler idempotente, pois SQS entrega pelo menos uma vez.
- Limitação: confirmar quais runtimes e funcionalidades de Lambda o FakeCloud suporta.

## Pré-requisitos

- [ ] Issues 008, 010 e 011 concluídas.

## Tarefas

### 1. Preparação

- [ ] Confirmar o runtime suportado pelo FakeCloud para o handler já escrito em `backend/lambda/`.
- [ ] Validar o contrato JSON da mensagem já definido em `backend/src/features/files/file-event.dto.ts`: campos obrigatórios, tipos, tamanho máximo (500 MB) e `fileId` como chave de idempotência.

### 2. Implementação

- [ ] Validar no FakeCloud o handler de `backend/lambda/index.ts`: lê o lote, valida cada payload, grava no DynamoDB sem duplicar (usando `fileId`) e sinaliza falhas parciais à SQS.
- [ ] Confirmar a rejeição de payloads acima de 500 MB ou fora do schema antes de gravar (limite já implementado no schema).
- [ ] Empacotar o código e criar a Lambda via Terraform.
- [ ] Criar o event source mapping ligando a fila à Lambda, com tamanho de lote e relatório de falhas parciais definidos.
- [ ] Definir timeout da Lambda menor que o visibility timeout da fila (Issue 011).
- [ ] Passar nome da tabela e demais configurações por variáveis de ambiente, sem segredos.
- [ ] Usar reserved concurrency e retenção de logs se o FakeCloud suportar; caso contrário, registrar a limitação.

### 3. Segurança e boas práticas

- [ ] Usar a role da Issue 008, sem permissões extras.
- [ ] Não registrar dados sensíveis nos logs.
- [ ] Rejeitar payloads inválidos antes de gravar.
- [ ] Não passar segredos por variáveis de ambiente.

### 4. Testes e automação

- [ ] Conferir os testes unitários já presentes em `backend/tests/unit/` (payload válido, inválido, acima do limite e mensagem repetida) e estender se faltar algum caso.
- [ ] Executar e, se necessário, ampliar o teste de integração `backend/tests/integration/flow.test.ts`: mensagem na fila gera item na tabela; hoje ele não exerce o upload feito pela API.

## Entrega

Artefatos que deverão existir ao final da Issue:

- `backend/lambda/` (já presente; validar e empacotar)
- `modules/compute` (a criar)
- Testes unitários e de integração (já presentes; executar contra o FakeCloud)

## Definition of Done

Este é o único ponto de verificação da Issue.

- [ ] Mensagem válida vira item no DynamoDB.
- [ ] Mensagem inválida acaba na DLQ.
- [ ] Reprocessar a mesma mensagem não duplica dados.
- [ ] O timeout da Lambda é menor que o visibility timeout da fila.
- [ ] Nenhuma credencial ou informação sensível versionada.
- [ ] Nada depende de alteração manual não documentada.
- [ ] Evidências principais (outputs, prints ou logs) guardadas no PR ou em `docs/`.
- [ ] A Issue pode ser encerrada sem pendências técnicas.
