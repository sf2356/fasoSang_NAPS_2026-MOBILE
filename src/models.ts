export type GroupeSanguin = 'A_PLUS' | 'A_MOINS' | 'B_PLUS' | 'B_MOINS' | 'AB_PLUS' | 'AB_MOINS' | 'O_PLUS' | 'O_MOINS';
export type NiveauUrgence = 'NORMAL' | 'ELEVE' | 'CRITIQUE';
export type TypeNotification = 'URGENT' | 'RAPPEL' | 'INFO';
export type StatutDon = 'REALISE' | 'ANNULE' | 'REPORTE' | 'EN_ATTENTE';

export const GROUPES: { value: GroupeSanguin; label: string }[] = [
  { value: 'A_PLUS', label: 'A+' }, { value: 'A_MOINS', label: 'A-' },
  { value: 'B_PLUS', label: 'B+' }, { value: 'B_MOINS', label: 'B-' },
  { value: 'AB_PLUS', label: 'AB+' }, { value: 'AB_MOINS', label: 'AB-' },
  { value: 'O_PLUS', label: 'O+' }, { value: 'O_MOINS', label: 'O-' },
];

export const labelGroupe = (g?: GroupeSanguin | null): string =>
  GROUPES.find(x => x.value === g)?.label ?? '—';

export interface ApiResponse<T> { success: boolean; message: string; data: T; timestamp: string; }

export interface AuthResponse {
  token: string; email: string; nom: string; prenom: string;
  role: 'DONNEUR' | 'CENTRE' | 'ADMIN'; message: string; success: boolean;
}

export interface Donneur {
  id: number; email: string; nom: string; prenom: string; telephone: string;
  groupeSanguin: GroupeSanguin; poids: number; age: number; dateNaissance: string;
  disponible: boolean; dernierDon: string | null; prochainDon: string | null;
  adresse: string | null; region: string | null; province: string | null;
  ville: string | null; commune: string | null;
  latitude: number | null; longitude: number | null;
}

export interface BesoinUrgent {
  id: number; centreId: number; centreNom: string; groupeSanguin: GroupeSanguin;
  quantiteNecessaire: number; urgence: NiveauUrgence; description: string | null;
  dateCreation: string; dateExpiration: string; actif: boolean;
}

export interface Campagne {
  id: number; centreId: number; centreNom: string; titre: string;
  description: string | null; dateDebut: string; dateFin: string;
  lieu: string | null; objectif: number | null; statut: string; dateCreation: string;
}

export interface Don {
  id: number; centreNom: string; campagneTitre: string | null;
  dateDon: string; volumeMl: number; statut: StatutDon;
}

export interface AppNotification {
  id: number; sujet: string; message: string; type: TypeNotification;
  dateEnvoi: string; lu: boolean;
}

export interface Eligibilite { peutDonner: boolean; motifs: Record<string, string>; }

export interface Centre {
  id: number; nom: string; adresse: string; telephone: string | null;
  ville: string | null; region: string | null;
  latitude: number | null; longitude: number | null; actif: boolean;
}
