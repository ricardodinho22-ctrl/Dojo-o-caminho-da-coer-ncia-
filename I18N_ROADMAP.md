# DOJO — Plano de internacionalização

## Objetivo

Preparar a base para português brasileiro, inglês, espanhol, mandarim simplificado e hindi, sem publicar traduções incompletas.

## Estratégia

1. Manter `pt-BR` como idioma de referência até a estabilização do produto.
2. Centralizar textos de interface em arquivos de mensagens por locale, com chaves estáveis.
3. Não usar traduções automáticas em runtime para mensagens de erro, segurança, privacidade ou conteúdo filosófico.
4. Formatar datas, horários, números e pluralização com APIs de internacionalização do navegador (`Intl`).
5. Separar conteúdo de interface de reflexões, textos legais e conteúdo editorial.
6. Permitir fallback explícito para `pt-BR` quando uma chave ainda não existir.
7. Não alterar idioma de registros pessoais escritos pelo usuário.
8. Validar textos longos, fontes, quebra de linha, acessibilidade e direção de leitura em cada idioma.

## Fases

- Fase A: inventariar todas as strings atuais e identificar mensagens dinâmicas.
- Fase B: criar catálogo pt-BR completo e helper de tradução com fallback.
- Fase C: adicionar seletor de idioma e persistência de preferência.
- Fase D: traduzir e revisar inglês e espanhol.
- Fase E: adaptar mandarim simplificado e hindi, incluindo fontes, quebra de linha e formatos regionais.
- Fase F: executar testes visuais, funcionais e de acessibilidade por locale.

## Critérios de conclusão

- Nenhuma chave visível sem tradução/fallback.
- Nenhum texto crítico de autenticação, exclusão, privacidade ou erro traduzido parcialmente.
- Datas e horários exibidos no locale escolhido.
- Preferência sincronizada sem sobrescrever dados pessoais.
- Testes em Android e desktop para cada idioma publicado.

A internacionalização ainda não está implementada no aplicativo 2.5; este documento registra o plano para a próxima etapa, após a validação da experiência em português.
