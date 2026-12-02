import { cursosExternos, treinamentosInternos } from "@/data/treinamentos";
import type { CursoExterno, RequisitoId, TreinamentoInterno, Vaga } from "@/lib/tipos";

export type SugestaoCurso = {
  requisito: RequisitoId;
  obrigatorio: boolean;
  /** Treinamento interno com turma antes da admissão. */
  interno: TreinamentoInterno | null;
  /** Curso externo, quando não há interno a tempo. */
  externo: CursoExterno | null;
  /** Treinamento interno que existe, mas só tem turma depois da admissão. */
  internoTarde: TreinamentoInterno | null;
};

/** Para cada requisito faltante: primeiro o treinamento interno a tempo, senão o curso externo. */
export function sugerirCursos(
  vaga: Vaga,
  faltantes: { requisito: RequisitoId; obrigatorio: boolean }[],
): SugestaoCurso[] {
  return faltantes.map(({ requisito, obrigatorio }) => {
    const internos = treinamentosInternos.filter((t) => t.cobre.includes(requisito));
    const interno = internos.find((t) => t.proximaTurma < vaga.admissaoDesejada) ?? null;
    const internoTarde = interno ? null : (internos[0] ?? null);
    const externo = interno ? null : (cursosExternos.find((c) => c.cobre.includes(requisito)) ?? null);
    return { requisito, obrigatorio, interno, externo, internoTarde };
  });
}
