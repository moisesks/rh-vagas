# Uma linha por padrão, baldeação opcional

O cálculo padrão de transporte só aceita **uma linha** do bairro até a fábrica. A baldeação existe como opção na tela da vaga ("Aceitar baldeação entre linhas") e só é tentada quando não há ônibus direto. Uma ida com baldeação **nunca é Viável**: no máximo Apertado, com o motivo visível.

**Por que:** a baldeação é frágil (atraso em uma linha derruba a conexão, a espera é maior), e o objetivo do sistema é evitar o pedido de demissão em poucos meses. Com a regra padrão, o candidato sem ônibus direto aparece como Inviável; ligando a opção, o recrutador vê quem poderia chegar e decide com o risco à mostra.

**Limites do modelo:** a espera na baldeação fica entre 4 e 30 min e as duas paradas precisam estar a até 150 m. A volta com baldeação só confere o horário de saída da fábrica; o horário da conexão perto de casa não é modelado, porque os dados não têm sentido de volta por parada.

**Alternativas descartadas:** baldeação sempre ligada (muda o resultado da demo e esconde o risco); sem baldeação nunca (descarta quem poderia ser atendido).
