# Spec: Vaga que Chega (MVP do workshop)

Status: ready-for-agent

## Problem Statement

Na indústria, o recrutador aprova um **Candidato** que atende os **Requisitos** da **Vaga** e, poucos meses depois, ele pede demissão porque leva duas horas para chegar ou porque não existe ônibus no horário do **Turno** (por exemplo, entrada às 05:40). O RH também perde tempo entrevistando quem não tem um curso obrigatório (NR-12, empilhadeira). Hoje ninguém cruza o turno com os horários das **Linhas** de ônibus e a distância até a **Parada** na hora de contratar, e quando um bom candidato não serve no turno da vaga ele é simplesmente descartado.

## Solution

Um app web em que o recrutador abre uma **Vaga** e vê o ranking de todos os **Candidatos** do banco, com o **Score** de cada um. O app explica, linha a linha, a qualificação, a experiência, a parada mais próxima, a **Situação de transporte** e a **Compatibilidade de turno**. Em vez de só descartar, ele sugere o que resolve: oferecer um **Turno alternativo** em que o candidato consegue chegar, ou um **Treinamento interno** que cobre o requisito faltante antes da admissão. Também mostra o **Score potencial** depois dessas sugestões. Um mapa mostra a fábrica, as casas e as linhas, e um botão gera um **Parecer** de IA em até duas frases. Todos os dados são fictícios.

## User Stories

1. As a recrutador, I want to see the list of open Vagas with cargo, setor and turno, so that I can choose which one to work on.
2. As a recrutador, I want each Vaga card to show how many Candidatos are Compatíveis out of the total, so that I know at a glance which Vagas are easy to fill.
3. As a recrutador, I want the Vagas list to show only Vagas with status ABERTA by default, so that closed positions don't distract me.
4. As a recrutador, I want to open a Vaga and see its cargo, setor, Turno principal with entry and exit times, and its obligatory and desirable Requisitos, so that I understand what I'm hiring for.
5. As a recrutador, I want every Candidato in the bank ranked by Score for the Vaga, so that I start interviews with the best fits.
6. As a recrutador, I want each row to show the Candidato's name, city and neighborhood, so that I recognise who they are.
7. As a recrutador, I want to see qualification as "4/5 requisitos — falta NR-12", so that I know exactly what's missing.
8. As a recrutador, I want a Candidato missing an obligatory Requisito to be flagged "precisa de curso" rather than removed, so that I don't lose good people over a fixable gap.
9. As a recrutador, I want Escolaridade to count hierarchically (Técnico or Superior meets Ensino Médio), so that more qualified people aren't penalised.
10. As a recrutador, I want to see relevant experience as "2a 6m em prensa (desejado: 1 ano)", so that I can compare experience against what the Vaga wants.
11. As a recrutador, I want only experience in the Vaga's relevant areas to count, so that unrelated jobs don't inflate the Score.
12. As a recrutador, I want to see the nearest useful Parada as "Parada a 350 m · Linha 25", so that I know how far the Candidato walks.
13. As a recrutador, I want the Situação de transporte shown as Viável, Apertado or Inviável with a summary (line, stop distance, arrival time, Folga, return time), so that I can judge the commute concretely.
14. As a recrutador, I want an Apertado commute to count as "consegue chegar" but with a visible warning, so that I can still consider the Candidato knowing the risk.
15. As a recrutador, I want the Candidato's availability compared to the Vaga's Turno, so that I don't call someone who never marked that Turno.
16. As a recrutador, I want each Candidato classified as Compatível, Realocável, Sem disponibilidade or Incompatível, so that I know what action fits each person.
17. As a recrutador, I want a Realocável Candidato to come with a suggestion like "Oferecer o 2º turno: chega com a Linha 40 às 13:35", so that I can make a concrete offer instead of discarding them.
18. As a recrutador, I want a missing Requisito to come with the Treinamento interno that covers it (name, hours, next class date, zero cost), so that the company can close the gap for free.
19. As a recrutador, I want a Treinamento interno to be suggested only if its class starts before the Vaga's admission date, so that the suggestion is actually usable.
20. As a recrutador, I want the Curso externo suggested when no Treinamento interno is available in time, so that I always see a path to close the gap.
21. As a recrutador, I want Treinamentos internos to cover both obligatory and desirable Requisitos, so that the Score potencial reflects every gap the company can close.
22. As a recrutador, I want to see the number of seats in a Treinamento interno class, so that I have a sense of availability (without the app reserving seats).
23. As a recrutador, I want to see the Score (0–100) and the Score potencial side by side, so that I understand how much the suggestions would change the picture.
24. As a recrutador, I want a stacked bar showing how qualification, experience, transport and proximity contribute to the Score, so that I see why the Score is what it is.
25. As a recrutador, I want Candidatos with Inviável transport in the Turno principal to go to the end of the list with the reason visible, so that the top of the ranking is people who can actually arrive.
26. As a recrutador, I want a Candidato who didn't mark availability for the Turno principal to score 0 on transport and proximity, so that the Score reflects that they can't take this Turno as it is.
27. As a recrutador, I want to filter to "só viáveis de transporte", so that I focus on people who can arrive.
28. As a recrutador, I want to filter to "só 100% aptos", so that I see only people who meet every Requisito today.
29. As a recrutador, I want to filter by "parada a até X m", so that I can limit walking distance.
30. As a recrutador, I want to include or exclude Realocáveis and people fixable by Treinamento interno, so that I can choose between a strict and a flexible view.
31. As a recrutador, I want to sort by Score, nearest Parada, shortest commute time or experience, so that I can look at the ranking from different angles.
32. As a recrutador, I want the 2º turno return trip to be a Volta noturna that drops the Candidato at their door when they live within 1,500 m of a Parada on the Linha, so that nobody walks home alone at night.
33. As a recrutador, I want the Volta noturna to show as "🌙 Volta 22:35 · desembarque na porta", so that I can reassure the Candidato about safety.
34. As a recrutador, I want a Candidato who lives more than 1,500 m from the Linha to be Inviável for the 2º turno return, so that the detour stays reasonable.
35. As a recrutador, I want a map with the factory, the Candidatos' homes coloured by viability, the bus Linhas and the Paradas, so that I can see the geography of the problem.
36. As a recrutador, I want clicking a Candidato to highlight their home and the Linha they would use on the map, so that I can explain the commute visually.
37. As a gestor da área, I want a "Explicar com IA" button that gives a Parecer of at most two sentences, so that I understand why a Candidato was recommended without reading every number.
38. As a gestor da área, I want the Parecer to say whether to interview, the main strength and the main risk, so that it's actionable.
39. As a gestor da área, I want the Parecer to name the Treinamento interno or Curso externo that fixes a missing Requisito, so that the next step is clear.
40. As a gestor da área, I want the Parecer to recommend the Turno alternativo when the Candidato is Realocável, so that the reallocation is part of the recommendation.
41. As a gestor da área, I want the Parecer never to mention age, gender, origin or other personal characteristics, so that the recommendation is fair.
42. As a gestor da área, I want the Parecer to only explain numbers the app already calculated, so that the AI never invents data.
43. As a presenter of the demo, I want a template Parecer when no AI key is configured, so that the demo never breaks.
44. As a recrutador, I want to open a Candidato page with their data, courses and available Turnos, so that I can review one person in depth.
45. As a recrutador, I want the Candidato page to rank the Vagas that fit them best, so that I can place a good person in the right position.
46. As a recrutador, I want the Candidato page to show a Turno × transport matrix (✅/⚠️/❌ for going and returning), so that I see every Turno they can work.
47. As a recrutador, I want the Candidato page to list "o que falta" for each Vaga, with the Treinamento interno first and the Curso externo second, so that I can plan their training.
48. As a presenter of the demo, I want the mock data to include the demo cases (C1 ideal, C2 most experienced but Realocável, C3 next to the stop but missing NR-12, C4 Apertado, C5 fit for V3, C6 available only for Comercial, C7 only reachable by a Linha that doesn't pass the factory), so that the demo script tells the intended story.
49. As a presenter of the demo, I want the app deployed on Vercel early and after each step, so that I always have a working version to show.

## Implementation Decisions

- **Stack**: Next.js (App Router) with TypeScript and Tailwind, deployed to Vercel. No database: all data is mock and lives in static data modules (Vagas, Turnos, Candidatos, Linhas, Treinamentos internos, Cursos externos, factory).
- **Candidato pool**: every Candidato in the bank is evaluated against every Vaga. There is no candidatura concept.
- **Requisitos as canonical IDs**: every Requisito has a canonical ID (e.g. NR-12, NR-11, NR-10, EMPILHADEIRA, CNH-B, LEITURA-DESENHO, CLP, DIAGRAMAS-ELETRICOS, ENSINO-MEDIO, TECNICO-ELETRO). Candidatos list the IDs they hold; Treinamentos internos and Cursos externos declare which IDs they cover. Escolaridade is hierarchical (Fundamental < Médio < Técnico < Superior), and Ensino Médio can't be covered by a course.
- **Qualificação (0–100)**: obligatory Requisitos weigh 2, desirable weigh 1; qualificação = points met / points possible × 100.
- **Experiência (0–100)**: sum the months of experiences whose area is in the Vaga's relevant areas; experiência = min(months / desired months, 1) × 100.
- **Transport module — the central rule engine** (a deep module with a small interface: given a home location, a Turno and the network, return the Situação de transporte with the chosen trip):
  - Walking distance = Haversine × 1.3; walking speed 80 m/min. The same distance is shown on screen.
  - Candidate Paradas: within 800 m walking.
  - Single Linha only, no transfers. The Linha must pass the Parada of the Candidato and the Parada da fábrica. A Linha that doesn't reach the factory never counts.
  - Time at each Parada = departure + the Parada's offset.
  - Ida: the **latest** bus arriving at the factory at least 10 min before the Turno starts.
  - Volta: the **first** bus leaving the factory between 0 and 45 min after the Turno ends.
  - Tempo de ida = walking + time on the bus (Folga excluded).
  - Viável: ida and volta exist, Folga ≥ 15 min, ida ≤ 75 min. Apertado: ida and volta exist, but Folga 10–14 min, or ida 76–100 min, or wait for the volta > 30 min. Inviável: no Parada within 800 m, no ida, no volta, or ida > 100 min.
  - Among several Linhas, pick the one with the shortest commute.
  - **Volta noturna** (2º turno return only): the bus drops the Candidato at the door if the home is within 1,500 m of any Parada of that Linha; walking on the return is zero. Beyond 1,500 m the return is impossible. The 1º turno pre-dawn ida is still on foot.
  - Points: Viável 100, Apertado 60, Inviável 0. Viável and Apertado both count as "consegue chegar".
- **Proximidade (0–100)**: walking distance to the ida Parada of the best working Linha (or the nearest Parada if none works); 100 if ≤ 200 m, 80 if ≤ 400 m, 50 if ≤ 600 m, 20 if ≤ 800 m, 0 beyond. Not affected by the Volta noturna.
- **Compatibilidade de turno**, decided in this order: Compatível (available in the Turno principal and can arrive), Realocável (available in some Turno alternativo and can arrive there), Sem disponibilidade (can arrive in some Turno of the Vaga but didn't mark availability for any of them), Incompatível (otherwise).
- **Treinamento interno**: for each missing Requisito (obligatory or desirable), suggest a Treinamento interno that covers it with a class starting strictly before the Vaga's admission date; otherwise suggest the Curso externo. Class seats are displayed only, never reserved.
- **Score** = qualificação × 0.35 + experiência × 0.20 + transporte × 0.30 + proximidade × 0.15, computed on the Turno principal. Weights live in one config module. If the Candidato didn't mark availability for the Turno principal, transporte and proximidade count as 0.
- **Score potencial**: same formula, using the best Turno alternativo (when Realocável) and counting the Requisitos covered by Treinamentos internos as met.
- **Ranking order**: by Score, with Inviável transport in the Turno principal pushed to the end. Alternative orders: nearest Parada, shortest commute, experience.
- **Evaluation module** (the top seam): given a Vaga and the mock data, returns the full ranking. Each entry carries the qualification breakdown, experience, proximity, transport per Turno, Compatibilidade de turno, suggestions, Score, Score potencial and the per-criterion contributions. Screens and the AI route only consume this result.
- **Demo numbers**: the demo script uses whatever the code computes. The briefing's "58 → 91" for C2 doesn't fit the formulas (closest is about 58 → 88). The mock data is tuned so the C2 story stays true.
- **Screens**: Vagas list; Vaga + ranking with filters, sorting, the stacked Score bar and the map; Candidato page.
- **Map**: Leaflet with OpenStreetMap tiles, loaded on the client only (no server rendering).
- **AI Parecer**: a server endpoint receives the Vaga, the Candidato and the evaluation already computed, and returns at most two sentences in Brazilian Portuguese using the system prompt from the briefing. It calls a Claude model through the Vercel AI Gateway with the AI SDK. The key comes only from the environment (OIDC on Vercel, a local key in development) and is never in the code. With no key or on failure, it falls back to a template Parecer built from the same data.

## Testing Decisions

- Good tests check external behaviour through the public interface: given inputs, assert the result a recrutador would see (status, chosen Linha, times, Score). They don't assert internal helpers or intermediate structures, so the internals can be rewritten freely.
- **Seam 1 — Transport module**: given a home location, a Turno and the Linhas, assert the Situação de transporte, the chosen Linha, arrival time, Folga and return time. Cases: Viável, Apertado by Folga (C4, 12 min), Inviável with no Parada within 800 m, Inviável because the only Linha doesn't pass the factory (C7, Linha 08), no ida bus in time (C2 in the 1º turno), and the Volta noturna inside and beyond 1,500 m.
- **Seam 2 — Evaluation module**: given a Vaga and the mock data, assert the ranking outcomes for the demo cases. C1 is on top of V1 and Compatível. C2 is Realocável for V1 with Score potencial well above Score. C3 is missing NR-12 with T1 suggested and Score potencial above Score. C6 is Sem disponibilidade. C7 is Incompatível. C5 is Compatível for V3, and V3 suggests the Curso externo for NR-10 because T4 is after admission.
- No tests for screens, the map or the AI route in the MVP.
- Prior art: none. The repo is empty, so these are the first tests.

## Out of Scope

- Real routes and schedules (GTFS) and real walking routing.
- The company's own chartered bus as a Linha.
- Transfers between Linhas.
- Reading CVs (PDF) with AI to extract courses.
- A candidate portal ("vagas que chegam até você").
- Integration with an ATS or HR ERP.
- Turnover prediction from commute time.
- Reserving seats in Treinamento interno classes.
- Editing the Score weights on screen (only if time is left).
- Authentication and any real personal data.

## Further Notes

- Built live in the workshop "Do problema ao protótipo com Claude Code" (AI Day Caldeira, 01/12) with a time box of about 2h30. If time runs short, cut in this order: Candidato page, then extra filters and sorts, then the map. The core is the ranking with the Turno suggestion and the Treinamento interno.
- Deploy early and after each step.
- All data is fictitious: company, Candidatos, Linhas and schedules.
- Vocabulary follows GLOSSARY.md.
