# Spec: Controle de ponto e automações

Status: ready-for-human

## Problema

O RH só descobre no fechamento da folha que alguém esqueceu de bater a saída, que entrou pela catraca sem bater o ponto ou que fez hora extra sem aprovação. Também não há como ver onde o crachá passou (portaria, prédio, refeitório) para entender o que aconteceu. E o combinado da fábrica é tomar café no refeitório **antes** de bater o ponto, o que hoje ninguém confere.

## Solução (protótipo)

- Aba **Ponto**: espelho de um dia com cada **Passagem** do crachá (catracas das portarias, relógios de ponto dos prédios, refeitório), jornada, **Hora extra** (tolerância de 10 min da CLT, art. 58, § 1º) e atraso.
- **Agente de ponto**: roda no fim do dia as automações ligadas e escreve os e-mails. Hoje eles só aparecem numa caixa de saída simulada.
- Aba **Automações**: o RH monta regras "quando (gatilho) → então (ação)". Gatilhos: esqueceu a saída, café depois do ponto, entrou sem bater ponto, hora extra, atraso; cada um com parâmetro em minutos e filtro por setor. Ação: e-mail para colaborador, gestor e/ou RH. Tem prévia com o dia de exemplo. Só o perfil Recrutador (RH) edita; o Gestor vê em modo leitura.
- **Hora extra**: o Gestor aprova ou recusa na aba Ponto.
- **Painel e Relatórios**: resumo do ponto do dia, totais por setor e espelho em CSV.

Dados fictícios em `data/ponto.ts`; regras em `lib/ponto.ts`; automações salvas no navegador (`vqc:automacoes`).

## Pendências

Ver `issues/`. As marcadas `needs-info` esperam uma decisão do dono do produto.
