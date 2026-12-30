import { classesApi } from '../../../api/classes.api';
import { matieresApi } from '../../../api/matieres.api';
import { trimestresApi } from '../../../api/trimestres.api';
import type { Classe, Matiere, Trimestre } from '../../../api/types';
import { CrudSection } from './CrudSection';

export function StructureTab() {
  return (
    <div className="space-y-6">
      <CrudSection<Classe>
        title="Classes"
        api={classesApi}
        fields={[{ name: 'nom', label: 'Nom' }, { name: 'niveau', label: 'Niveau' }]}
        extra={{ header: 'Élèves', render: (c) => c._count.eleves }}
      />
      <CrudSection<Matiere>
        title="Matières"
        api={matieresApi}
        fields={[{ name: 'nom', label: 'Nom' }]}
        extra={{ header: 'Affectations', render: (m) => m._count.enseignements }}
      />
      <CrudSection<Trimestre>
        title="Trimestres"
        api={trimestresApi}
        fields={[
          { name: 'nom', label: 'Nom' },
          { name: 'dateDebut', label: 'Début', type: 'date' },
          { name: 'dateFin', label: 'Fin', type: 'date' },
          { name: 'maxEvaluationsParJour', label: 'Évaluations max / jour', type: 'number' },
        ]}
      />
    </div>
  );
}
