# Vaga que Chega

Sistema de RH que avalia, antes da entrevista, se um **Candidato** atende os **Requisitos** de uma **Vaga** e se consegue chegar à fábrica no **Turno** dela usando as **Linhas** de ônibus.

## Vaga e turno

**Vaga**:
Uma posição aberta para um cargo e setor, com **Requisitos**, experiência desejada, um **Turno principal** e uma data de admissão desejada.
_Avoid_: Posição, oportunidade

**Turno**:
Janela fixa de trabalho com horário de entrada e de saída (1º turno, 2º turno, Comercial).
_Avoid_: Horário, escala

**Turno principal**:
O **Turno** para o qual a **Vaga** foi aberta; é o único que entra no **Score**.

**Turno alternativo**:
Outro **Turno** em que a mesma função da **Vaga** também existe e para o qual o **Candidato** pode ser realocado.

## Candidato e qualificação

**Candidato**:
Pessoa do banco de currículos. É avaliada contra todas as **Vagas**, tenha ou não uma **Candidatura** nelas.
_Avoid_: Aplicante

**Candidatura**:
Registro de que o **Candidato** se aplicou a uma **Vaga** específica. Não muda o **Score**; serve para filtrar quem já demonstrou interesse.
_Avoid_: Inscrição, aplicação

**Requisito**:
Algo que a **Vaga** exige (obrigatório) ou prefere (desejável): escolaridade, curso, habilitação ou competência, identificado por um nome canônico (ex.: NR-12, EMPILHADEIRA, CNH-B).
_Avoid_: Pré-requisito, critério

**Escolaridade**:
**Requisito** hierárquico: um nível mais alto atende um mais baixo (Técnico ou Superior atende Ensino Médio).

**Treinamento interno**:
Turma oferecida pela própria empresa, sem custo, de uma área (Segurança, Operação, Qualidade, Idiomas, Inclusão). Pode cobrir **Requisitos**; nesse caso só serve para uma **Vaga** se a turma começa antes da admissão.
_Avoid_: Capacitação, curso interno

**Curso externo**:
Curso de uma instituição de fora que cobre um **Requisito**; sugerido quando não há **Treinamento interno** a tempo.

## Deslocamento

**Linha**:
Rota de ônibus com uma sequência ordenada de **Paradas** e horários de partida; só serve ao **Candidato** se passa na **Parada da fábrica**.

**Parada da fábrica (PF)**:
A **Parada** em frente ao portão da fábrica, destino de ida e origem de volta.

**Folga**:
Minutos entre a chegada do ônibus na **Parada da fábrica** e a entrada do **Turno**.

**Volta noturna**:
A volta do 2º turno, em que o ônibus desvia da rota para deixar o **Candidato** na porta de casa, por segurança; só existe se a casa fica perto o bastante de alguma **Parada** da **Linha**.
_Avoid_: Fretado, desembarque especial

**Dia de serviço**:
Tipo de dia dos horários das **Linhas**: dia útil, sábado ou domingo/feriado (feriado usa os horários de domingo).

**Situação de transporte**:
Se o **Candidato** consegue ir e voltar num **Turno**: Viável, Apertado (vai e volta, mas com pouca **Folga** ou viagem longa) ou Inviável. Viável e Apertado contam como "consegue chegar".
_Avoid_: Rota OK, acessível

## Resultado

**Compatibilidade de turno**:
Situação do **Candidato** diante dos turnos da **Vaga**, decidida nesta ordem: Compatível (disponível no **Turno principal** e consegue chegar), Realocável (disponível num **Turno alternativo** e consegue chegar nele), Sem disponibilidade (consegue chegar em algum turno, mas não marcou disponibilidade para ele) ou Incompatível.

**Score**:
Nota de 0 a 100 do **Candidato** para a **Vaga**, calculada no **Turno principal** e com o que ele tem hoje.

**Score potencial**:
O **Score** depois de aplicar as sugestões: o melhor **Turno alternativo** e os **Treinamentos internos** que cobrem os **Requisitos** faltantes.

**Perfil**:
Papel de quem usa o sistema: recrutador (faz tudo), gestor (só lê) ou candidato (vê só o próprio painel). Simulado, sem login real.

**Parecer**:
Explicação em até duas frases, escrita pela IA para o recrutador, a partir de resultados que já foram calculados; a IA não calcula nada.

## Ponto

**Colaborador**:
Pessoa já contratada, com matrícula, setor, **Turno** e gestor. Diferente do **Candidato**, que ainda está no processo seletivo.
_Avoid_: Funcionário, empregado

**Passagem**:
Registro de que o crachá de um **Colaborador** passou num leitor: catraca de portaria, relógio de ponto de um prédio ou refeitório.
_Avoid_: Batida, marcação (quando não for no relógio de ponto)

**Ponto**:
**Passagem** num relógio de ponto. No dia, o primeiro ponto é a entrada e o seguinte é a saída.

**Hora extra**:
Tempo entre a entrada e a saída que passa do **Turno** em mais de 10 minutos (tolerância da CLT, art. 58, § 1º). Acima da tolerância, conta inteiro. O gestor aprova ou recusa cada uma.

**Agente de ponto**:
Rotina que roda as **Automações** ligadas sobre as **Passagens** do dia e escreve os e-mails de aviso.

**Automação**:
Regra montada pelo RH: um **Gatilho**, com parâmetro em minutos e filtro de setor opcional, e uma ação (e-mail para colaborador, gestor e/ou RH). Pode ser ligada ou desligada.
_Avoid_: Regra, alerta, workflow

**Gatilho**:
O que faz uma **Automação** disparar: saída não batida, café depois do ponto, entrada sem ponto, **Hora extra** ou atraso.
_Avoid_: Evento, condição
