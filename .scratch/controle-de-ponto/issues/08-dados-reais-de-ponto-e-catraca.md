# 08: Ler passagens reais dos relógios de ponto e catracas

**Status:** needs-info
**Blocked by:** None

Hoje as passagens são fixas em `data/ponto.ts`, com um dia só.

Decidir:
- De onde vêm os dados: arquivo AFD do REP (Portaria 671), exportação do sistema de catracas, ou API do fornecedor?
- Onde guardar (banco de dados) e por quanto tempo (LGPD: localização do crachá é dado pessoal).
- Escolher o dia no espelho em vez do dia fixo.

- [ ] Importação do formato escolhido
- [ ] Seletor de data na aba Ponto
- [ ] Automações salvas no servidor, não só no navegador
