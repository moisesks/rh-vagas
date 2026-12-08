# 04: Rodar o agente sozinho, todo dia

**Status:** needs-info
**Blocked by:** 03

Hoje o agente "roda" quando a página abre, com hora fixa (07/12 às 23:30).

Decidir:
- Horário: uma vez no fim do dia (ex.: 23:30) ou a cada hora, para avisar a saída esquecida logo depois do turno?
- Onde roda: Vercel Cron chamando uma rota da API, ou outro agendador.
- Evitar e-mail repetido para a mesma ocorrência se rodar mais de uma vez.

- [ ] Rota da API que roda as automações do dia
- [ ] Agendamento configurado
- [ ] Mesma ocorrência não gera dois e-mails
