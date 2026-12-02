import { ModalityId, ModalityMeta, ModalitySlug } from "../types";
export { OFFLINE_SAMPLE_LIBRARY } from "./sampleCatalog";

export const MODALITIES: ModalityMeta[] = [
  {
    id: "xray",
    slug: "x-ray",
    code: "XR",
    name: "X-Ray",
    shortName: "X-Ray",
    description: "Plain radiographs, chest, abdominal, and skeletal projections.",
    clinicalScope: "Chest PA/AP · Abdomen · Spine · Pelvis · Extremities",
  },
  {
    id: "usg",
    slug: "usg-doppler",
    code: "US",
    name: "USG & Doppler",
    shortName: "USG & Doppler",
    description: "Gray-scale ultrasonography, KUB, small parts, and vascular Doppler.",
    clinicalScope: "Abdomen & Pelvis · KUB · Thyroid · Venous/Arterial/Carotid Doppler",
  },
  {
    id: "ct",
    slug: "ct-scan",
    code: "CT",
    name: "CT Scan",
    shortName: "CT Scan",
    description: "Non-contrast & contrast volumetric helical computed tomography.",
    clinicalScope: "NCCT Head · HRCT/CT Chest · CTPA · Abdomen & Pelvis · PNS · KUB",
  },
  {
    id: "mri",
    slug: "mri",
    code: "MR",
    name: "MRI",
    shortName: "MRI",
    description: "Multiplanar neurological, spine, and musculoskeletal MRI studies.",
    clinicalScope: "Brain/MRV · Cervical & Lumbar Spine · MRCP · Knee · Shoulder",
  },
];

export const MODALITY_BY_ID: Record<ModalityId, ModalityMeta> = {
  xray: MODALITIES[0],
  usg: MODALITIES[1],
  ct: MODALITIES[2],
  mri: MODALITIES[3],
};

export function modalityFromSlug(slug?: string | null): ModalityId | null {
  if (!slug) return null;
  const found = MODALITIES.find((m) => m.slug === slug || m.id === slug);
  return found ? found.id : null;
}

export function slugFromModality(id: ModalityId): ModalitySlug {
  return MODALITY_BY_ID[id].slug;
}
