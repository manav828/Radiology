import { LibraryItem, ModalityId, ModalityMeta, ModalitySlug } from "../types";

export const MODALITIES: ModalityMeta[] = [
  {
    id: "xray",
    slug: "x-ray",
    code: "XR",
    name: "X-Ray",
    shortName: "X-Ray",
    description: "Plain radiographs, chest, abdominal, and skeletal projections.",
    clinicalScope: "Chest PA/AP · Abdomen · Spine · Extremities",
  },
  {
    id: "usg",
    slug: "usg-doppler",
    code: "US",
    name: "USG & Doppler",
    shortName: "USG & Doppler",
    description: "Gray-scale ultrasonography, KUB, small parts, and vascular Doppler.",
    clinicalScope: "Abdomen & Pelvis · KUB · Thyroid · Venous/Arterial Doppler",
  },
  {
    id: "ct",
    slug: "ct-scan",
    code: "CT",
    name: "CT Scan",
    shortName: "CT Scan",
    description: "Non-contrast & contrast volumetric helical computed tomography.",
    clinicalScope: "NCCT Head · HRCT/CT Chest · Abdomen & Pelvis · PNS · KUB",
  },
  {
    id: "mri",
    slug: "mri",
    code: "MR",
    name: "MRI",
    shortName: "MRI",
    description: "Multiplanar neurological, spine, and musculoskeletal MRI studies.",
    clinicalScope: "Brain · Cervical & Lumbar Spine · Knee · Shoulder",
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

const NOW_ISO = "2026-01-01T00:00:00.000Z";

export const OFFLINE_SAMPLE_LIBRARY: LibraryItem[] = [
  // X-Ray Normal
  {
    id: "sample-xray-chest-pa",
    kind: "normal",
    modality: "xray",
    title: "Chest X-Ray PA View",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: Chest X-Ray PA View (Sample Template)\n\n" +
      "TECHNIQUE:\nFrontal posteroanterior radiograph of the chest obtained in full inspiration.\n\n" +
      "FINDINGS:\nThe lung fields are clear bilaterally without focal consolidation, mass, or collapse.\n" +
      "No pleural effusion or pneumothorax is seen. Both costophrenic angles are sharp.\n" +
      "The cardiomediastinal silhouette is normal in size and contour (cardiothoracic ratio within normal limits).\n" +
      "Both hila appear normal in size and density.\n" +
      "The domes of the diaphragm are smooth and normal in position.\n" +
      "The visualized bony thorax and soft tissues are unremarkable.\n\n" +
      "IMPRESSION:\nNormal chest radiograph. [Sample placeholder — verify against institutional protocol before clinical sign-off.]",
  },
  {
    id: "sample-xray-abdomen",
    kind: "normal",
    modality: "xray",
    title: "Abdomen X-Ray Erect & Supine",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: Abdomen X-Ray (Sample Template)\n\n" +
      "TECHNIQUE:\nSupine and erect anteroposterior radiographs of the abdomen.\n\n" +
      "FINDINGS:\nBowel gas pattern is unremarkable with no abnormal small or large bowel dilatation.\n" +
      "No multiple air-fluid levels or pneumoperitoneum under the domes of the diaphragm.\n" +
      "No radiopaque calculus is seen along the expected course of the kidneys, ureters, or urinary bladder.\n" +
      "Bilateral psoas shadows and preperitoneal fat planes are preserved.\n" +
      "Visualized lumbar spine and pelvic bones show no acute bony abnormality.\n\n" +
      "IMPRESSION:\nUnremarkable abdominal radiograph. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-xray-cspine",
    kind: "normal",
    modality: "xray",
    title: "Cervical Spine X-Ray AP & Lateral",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: Cervical Spine X-Ray AP & Lateral (Sample Template)\n\n" +
      "TECHNIQUE:\nAnteroposterior and lateral radiographs of the cervical spine.\n\n" +
      "FINDINGS:\nCervical lordosis is maintained. Vertebral alignment is intact along the anterior, posterior, and spinolaminar lines.\n" +
      "Vertebral body heights and intervertebral disc spaces are preserved.\n" +
      "No fracture, subluxation, or osteolytic/osteoblastic lesion is identified.\n" +
      "Prevertebral soft tissue shadow is within normal limits.\n\n" +
      "IMPRESSION:\nNormal cervical spine radiographs. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-xray-knee",
    kind: "normal",
    modality: "xray",
    title: "Knee Joint X-Ray AP & Lateral",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: Knee Joint X-Ray (Sample Template)\n\n" +
      "TECHNIQUE:\nAnteroposterior and lateral views of the knee joint.\n\n" +
      "FINDINGS:\nVisualized distal femur, proximal tibia, fibula, and patella demonstrate normal bone density and trabecular pattern.\n" +
      "No fracture, dislocation, or focal osseous lesion is identified.\n" +
      "Medial, lateral, and patellofemoral joint spaces are well preserved.\n" +
      "Surrounding soft tissues are unremarkable with no suprapatellar joint effusion.\n\n" +
      "IMPRESSION:\nNormal knee radiograph. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-xray-hand",
    kind: "normal",
    modality: "xray",
    title: "Hand & Wrist X-Ray AP & Oblique",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: Hand & Wrist X-Ray (Sample Template)\n\n" +
      "TECHNIQUE:\nAnteroposterior and oblique radiographs of the hand and wrist.\n\n" +
      "FINDINGS:\nVisualized carpal bones, metacarpals, phalanges, and distal radius and ulna show normal alignment and mineralization.\n" +
      "No acute fracture, dislocation, or periosteal reaction is seen.\n" +
      "Joint spaces are preserved with smooth articular surfaces.\n\n" +
      "IMPRESSION:\nNormal hand and wrist radiographs. [Sample placeholder — verify against institutional protocol.]",
  },
  // USG Normal
  {
    id: "sample-usg-whole-abdomen",
    kind: "normal",
    modality: "usg",
    title: "USG Whole Abdomen",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: Ultrasound Whole Abdomen (Sample Template)\n\n" +
      "TECHNIQUE:\nReal-time gray-scale and color Doppler sonography of the abdomen using curvilinear and linear transducers.\n\n" +
      "FINDINGS:\nLiver is normal in size and echotexture with smooth margins. No focal hepatic lesion or intrahepatic biliary radical dilatation.\n" +
      "Gallbladder is well distended with normal wall thickness and anechoic lumen; no calculus or pericholecystic fluid. Common bile duct is normal in caliber.\n" +
      "Pancreas and spleen are normal in size and echotexture.\n" +
      "Both kidneys are normal in size, shape, and cortical echogenicity with preserved corticomedullary differentiation. No calculus or hydronephrosis bilaterally.\n" +
      "Urinary bladder is well distended with smooth walls. No free intraperitoneal fluid.\n\n" +
      "IMPRESSION:\nNormal ultrasound examination of the whole abdomen. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-usg-abdomen-pelvis",
    kind: "normal",
    modality: "usg",
    title: "USG Abdomen & Pelvis",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: Ultrasound Abdomen & Pelvis (Sample Template)\n\n" +
      "TECHNIQUE:\nTransabdominal ultrasonography of the abdomen and pelvis.\n\n" +
      "FINDINGS:\nLiver, gallbladder, biliary tree, pancreas, spleen, and bilateral kidneys demonstrate normal size, contour, and echogenicity without focal lesion or calculus.\n" +
      "Urinary bladder is distended with regular wall contour. Pelvic organs appear unremarkable with no free fluid.\n\n" +
      "IMPRESSION:\nNormal sonographic study of the abdomen and pelvis. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-usg-kub",
    kind: "normal",
    modality: "usg",
    title: "USG KUB & Post-Void Residual",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: Ultrasound KUB Region (Sample Template)\n\n" +
      "TECHNIQUE:\nSonographic evaluation of the kidneys, ureters, and urinary bladder with post-void assessment.\n\n" +
      "FINDINGS:\nBoth kidneys are normal in size, position, and cortical echogenicity with preserved corticomedullary differentiation. No calculus or hydronephrosis.\n" +
      "Neither ureter is dilated. Urinary bladder is well distended with smooth walls; post-void residual urine volume is minimal.\n\n" +
      "IMPRESSION:\nNormal KUB ultrasound study. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-usg-thyroid",
    kind: "normal",
    modality: "usg",
    title: "High-Resolution Thyroid Ultrasound",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: Ultrasound of Neck & Thyroid Gland (Sample Template)\n\n" +
      "TECHNIQUE:\nHigh-frequency linear-array ultrasound and color Doppler examination of the thyroid gland and cervical lymph nodes.\n\n" +
      "FINDINGS:\nBoth lobes of the thyroid gland and isthmus are normal in size and homogeneous parenchymal echotexture. No focal nodule is identified.\n" +
      "No pathologically enlarged cervical lymph nodes are seen bilaterally.\n\n" +
      "IMPRESSION:\nNormal thyroid and neck ultrasound. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-usg-venous-doppler",
    kind: "normal",
    modality: "usg",
    title: "Lower Limb Venous Color Doppler",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: Lower Limb Venous Color Doppler (Sample Template)\n\n" +
      "TECHNIQUE:\nB-mode compression ultrasonography, color flow, and spectral Doppler assessment of the deep and superficial venous systems.\n\n" +
      "FINDINGS:\nCommon femoral, superficial femoral, popliteal, and visualized calf veins show normal luminal compressibility with no echogenic intraluminal thrombus.\n" +
      "Spontaneous, phasic venous flow with normal respiratory variation is demonstrated.\n\n" +
      "IMPRESSION:\nNo sonographic evidence of deep vein thrombosis. [Sample placeholder — verify against institutional protocol.]",
  },
  // CT Normal
  {
    id: "sample-ct-brain-plain",
    kind: "normal",
    modality: "ct",
    title: "CT Brain Plain (NCCT Head)",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: Non-Contrast CT Brain (Sample Template)\n\n" +
      "TECHNIQUE:\nAxial non-contrast helical CT scans of the brain from skull base to vertex.\n\n" +
      "FINDINGS:\nCerebral parenchyma demonstrates normal attenuation with preserved gray-white matter differentiation.\n" +
      "No acute intracranial hemorrhage, mass effect, or acute territorial infarction is evident.\n" +
      "Ventricular system, cortical sulci, and basal cisterns are normal with no midline shift. Visualized paranasal sinuses and calvarium are intact.\n\n" +
      "IMPRESSION:\nNormal non-contrast CT scan of the brain. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-ct-chest",
    kind: "normal",
    modality: "ct",
    title: "CT Chest",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: CT Thorax / Chest (Sample Template)\n\n" +
      "TECHNIQUE:\nVolumetric helical CT scan of the chest with lung and mediastinal window reconstructions.\n\n" +
      "FINDINGS:\nBoth lung fields demonstrate normal aeration with no consolidation, ground-glass opacity, nodule, or mass.\n" +
      "Trachea and major bronchi are patent. No pleural effusion or pneumothorax.\n" +
      "Heart size and mediastinal vessels are normal without significant lymphadenopathy.\n\n" +
      "IMPRESSION:\nNormal CT study of the thorax. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-ct-abdomen-pelvis",
    kind: "normal",
    modality: "ct",
    title: "CT Abdomen & Pelvis",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: CT Abdomen & Pelvis (Sample Template)\n\n" +
      "TECHNIQUE:\nHelical CT acquisition of the abdomen and pelvis with multiplanar reformats.\n\n" +
      "FINDINGS:\nLiver, gallbladder, spleen, pancreas, adrenal glands, and both kidneys show normal morphology and attenuation without focal lesion or calculus.\n" +
      "Bowel loops demonstrate normal caliber and wall thickness. No free intraperitoneal air or free fluid.\n\n" +
      "IMPRESSION:\nUnremarkable CT abdomen and pelvis. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-ct-pns",
    kind: "normal",
    modality: "ct",
    title: "CT Paranasal Sinuses (PNS)",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: CT Paranasal Sinuses (Sample Template)\n\n" +
      "TECHNIQUE:\nHigh-resolution non-contrast CT scan of the paranasal sinuses in axial, coronal, and sagittal planes.\n\n" +
      "FINDINGS:\nFrontal, ethmoid, sphenoid, and bilateral maxillary sinuses are well pneumatized and clear without mucosal thickening or fluid levels.\n" +
      "Ostiomeatal complexes are patent bilaterally. Nasal septum is central.\n\n" +
      "IMPRESSION:\nNormal CT study of the paranasal sinuses. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-ct-kub",
    kind: "normal",
    modality: "ct",
    title: "CT KUB (Non-Contrast)",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: Non-Contrast CT KUB (Sample Template)\n\n" +
      "TECHNIQUE:\nLow-dose non-contrast helical CT from the upper poles of the kidneys to the pubic symphysis.\n\n" +
      "FINDINGS:\nBoth kidneys are normal in size and attenuation with no renal calculus or perinephric stranding.\n" +
      "No hydroureteronephrosis or ureteric calculus is identified along either ureter. Urinary bladder is unremarkable.\n\n" +
      "IMPRESSION:\nNormal non-contrast CT KUB with no urolithiasis. [Sample placeholder — verify against institutional protocol.]",
  },
  // MRI Normal
  {
    id: "sample-mri-brain-plain",
    kind: "normal",
    modality: "mri",
    title: "MRI Brain Plain",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: MRI Brain Without Contrast (Sample Template)\n\n" +
      "TECHNIQUE:\nMultiplanar T1W, T2W, FLAIR, DWI/ADC, and SWI/GRE sequences of the brain.\n\n" +
      "FINDINGS:\nCerebral hemispheres, basal ganglia, thalami, brainstem, and cerebellum demonstrate normal signal intensity.\n" +
      "No area of restricted diffusion on DWI/ADC. No intracranial hemorrhage on SWI/GRE.\n" +
      "No space-occupying lesion, mass effect, or midline shift. Major flow voids are preserved.\n\n" +
      "IMPRESSION:\nNormal MRI examination of the brain. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-mri-cspine",
    kind: "normal",
    modality: "mri",
    title: "MRI Cervical Spine",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: MRI Cervical Spine (Sample Template)\n\n" +
      "TECHNIQUE:\nSagittal T1W, T2W, STIR and axial T2W sequences of the cervical spine.\n\n" +
      "FINDINGS:\nCervical lordosis and vertebral alignment are preserved. Vertebral bodies show normal height and marrow signal.\n" +
      "Intervertebral discs maintain normal hydration and height without disc herniation, canal stenosis, or foraminal narrowing.\n" +
      "Cervical spinal cord is normal in caliber and signal intensity.\n\n" +
      "IMPRESSION:\nNormal MRI study of the cervical spine. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-mri-lspine",
    kind: "normal",
    modality: "mri",
    title: "MRI Lumbar Spine",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: MRI Lumbosacral Spine (Sample Template)\n\n" +
      "TECHNIQUE:\nSagittal T1W, T2W, STIR and axial T1W/T2W sequences of the lumbar spine.\n\n" +
      "FINDINGS:\nLumbar lordosis and vertebral alignment are normal. Vertebral bodies show normal height and bone marrow signal.\n" +
      "Intervertebral discs at L1-L2 through L5-S1 maintain normal height and signal intensity without disc protrusion or canal stenosis.\n" +
      "Conus medullaris terminates at a normal level; cauda equina nerve roots are unremarkable.\n\n" +
      "IMPRESSION:\nNormal MRI study of the lumbar spine. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-mri-knee",
    kind: "normal",
    modality: "mri",
    title: "MRI Knee Joint",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: MRI Knee Joint (Sample Template)\n\n" +
      "TECHNIQUE:\nMultiplanar PD fat-saturated, T1W, and T2W sequences of the knee.\n\n" +
      "FINDINGS:\nACL, PCL, MCL, and LCL complexes are intact. Medial and lateral menisci show normal morphology and uniform low signal.\n" +
      "Articular cartilage is preserved. No significant joint effusion or marrow edema.\n\n" +
      "IMPRESSION:\nNormal MRI study of the knee joint. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-mri-shoulder",
    kind: "normal",
    modality: "mri",
    title: "MRI Shoulder Joint",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: MRI Shoulder Joint (Sample Template)\n\n" +
      "TECHNIQUE:\nOblique coronal, oblique sagittal, and axial PD fat-saturated, T1W, and T2W sequences of the shoulder.\n\n" +
      "FINDINGS:\nRotator cuff tendons (supraspinatus, infraspinatus, subscapularis, teres minor) are intact with normal signal.\n" +
      "Long head of biceps tendon and glenoid labrum are intact. No subacromial-subdeltoid bursal fluid.\n\n" +
      "IMPRESSION:\nNormal MRI study of the shoulder joint. [Sample placeholder — verify against institutional protocol.]",
  },
  // Positive Presets (Sample)
  {
    id: "sample-pos-xray-pneumonia",
    kind: "positive",
    modality: "xray",
    title: "Chest X-Ray — Right Lower Zone Consolidation (Sample)",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: Chest X-Ray PA View (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nFrontal posteroanterior chest radiograph in inspiration.\n\n" +
      "FINDINGS:\nPatchy airspace opacity with air bronchograms is noted in the right lower lung zone.\n" +
      "The left lung field is clear. No pneumothorax or significant pleural effusion is seen.\n" +
      "Cardiomediastinal silhouette and left costophrenic angle are normal.\n\n" +
      "IMPRESSION:\nRight lower zone consolidation, consistent with infective etiology/pneumonia in appropriate clinical context. Clinical correlation recommended.",
  },
  {
    id: "sample-pos-usg-fatty-liver",
    kind: "positive",
    modality: "usg",
    title: "USG Abdomen — Hepatomegaly with Fatty Liver & Cholelithiasis (Sample)",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: Ultrasound Whole Abdomen (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nReal-time gray-scale ultrasonography of the abdomen.\n\n" +
      "FINDINGS:\nLiver is mildly enlarged with diffuse increased parenchymal echogenicity and posterior acoustic attenuation, consistent with hepatic steatosis.\n" +
      "Gallbladder is distended and contains mobile echogenic calculi casting posterior acoustic shadowing; wall thickness is normal.\n" +
      "Common bile duct, pancreas, spleen, and bilateral kidneys appear normal.\n\n" +
      "IMPRESSION:\n1. Mild hepatomegaly with diffuse fatty infiltration (steatosis).\n2. Cholelithiasis without sonographic signs of acute cholecystitis.",
  },
  {
    id: "sample-pos-ct-sinusitis",
    kind: "positive",
    modality: "ct",
    title: "CT PNS — Bilateral Maxillary Sinusitis (Sample)",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: CT Paranasal Sinuses (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nHigh-resolution non-contrast CT scan of the paranasal sinuses in multiplanar reconstructions.\n\n" +
      "FINDINGS:\nCircumferential mucosal thickening with partial opacification is noted in both maxillary sinuses, causing narrowing of the ostiomeatal complexes.\n" +
      "Frontal, ethmoid, and sphenoid sinuses are well aerated. Bony sinus walls are intact.\n\n" +
      "IMPRESSION:\nBilateral maxillary sinusitis with ostiomeatal unit narrowing.",
  },
  {
    id: "sample-pos-mri-disc",
    kind: "positive",
    modality: "mri",
    title: "MRI Lumbar Spine — L4-L5 Posterocentral Disc Protrusion (Sample)",
    version: 1,
    is_system_sample: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
    content:
      "EXAMINATION: MRI Lumbosacral Spine (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nSagittal T1W, T2W, STIR and axial T2W sequences of the lumbar spine.\n\n" +
      "FINDINGS:\nAt L4-L5 level, there is disc desiccation with a broad-based posterocentral disc protrusion indenting the anterior thecal sac and mildly narrowing bilateral lateral recesses.\n" +
      "Remaining lumbar intervertebral discs show preserved height and hydration. Conus medullaris terminates normally.\n\n" +
      "IMPRESSION:\nL4-L5 disc desiccation with posterocentral disc protrusion causing mild lateral recess narrowing. Correlate with radicular symptoms.",
  },
];
