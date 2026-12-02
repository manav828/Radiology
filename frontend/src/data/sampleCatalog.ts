import { LibraryItem } from "../types";

const NOW_ISO = "2026-01-01T00:00:00.000Z";

type SeedSpec = {
  id: string;
  kind: "normal" | "positive";
  modality: "xray" | "usg" | "ct" | "mri";
  title: string;
  content: string;
};

const RAW_CATALOG: SeedSpec[] = [
  // ===================== X-RAY NORMAL (8) =====================
  {
    id: "sample-xray-chest-pa",
    kind: "normal",
    modality: "xray",
    title: "Chest X-Ray PA View",
    content:
      "EXAMINATION: Chest X-Ray PA View (Sample Template)\n\n" +
      "TECHNIQUE:\nFrontal posteroanterior radiograph of the chest obtained in full inspiration.\n\n" +
      "FINDINGS:\nThe lung fields are clear bilaterally without focal consolidation, mass, or collapse.\n" +
      "No pleural effusion or pneumothorax is seen. Both costophrenic angles are sharp.\n" +
      "The cardiomediastinal silhouette is normal in size and contour (cardiothoracic ratio within normal limits).\n" +
      "Both hila appear normal in size and density. The domes of the diaphragm are smooth and normal in position.\n" +
      "The visualized bony thorax and soft tissues are unremarkable.\n\n" +
      "IMPRESSION:\nNormal chest radiograph. [Sample placeholder — verify against institutional protocol before clinical sign-off.]",
  },
  {
    id: "sample-xray-chest-ap",
    kind: "normal",
    modality: "xray",
    title: "Chest X-Ray AP (Portable / Supine)",
    content:
      "EXAMINATION: Chest X-Ray AP View (Sample Template)\n\n" +
      "TECHNIQUE:\nPortable anteroposterior supine radiograph of the chest.\n\n" +
      "FINDINGS:\nLung parenchyma is clear bilaterally with no focal alveolar opacity, pulmonary edema, or pneumothorax.\n" +
      "No significant pleural effusion is identified. Cardiomediastinal contour appears unremarkable allowing for AP projection.\n" +
      "Visualized osseous structures and soft tissues are intact.\n\n" +
      "IMPRESSION:\nNo acute cardiopulmonary abnormality on AP chest radiograph. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-xray-abdomen",
    kind: "normal",
    modality: "xray",
    title: "Abdomen X-Ray Erect & Supine",
    content:
      "EXAMINATION: Abdomen X-Ray Erect & Supine (Sample Template)\n\n" +
      "TECHNIQUE:\nSupine and erect anteroposterior radiographs of the abdomen.\n\n" +
      "FINDINGS:\nBowel gas pattern is unremarkable with no abnormal small or large bowel dilatation.\n" +
      "No multiple air-fluid levels or pneumoperitoneum under the domes of the diaphragm.\n" +
      "No radiopaque calculus is seen along the expected course of the kidneys, ureters, or urinary bladder.\n" +
      "Bilateral psoas shadows and preperitoneal fat planes are preserved. Visualized lumbar spine and pelvic bones show no acute bony abnormality.\n\n" +
      "IMPRESSION:\nUnremarkable abdominal radiograph. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-xray-cspine",
    kind: "normal",
    modality: "xray",
    title: "Cervical Spine X-Ray AP & Lateral",
    content:
      "EXAMINATION: Cervical Spine X-Ray AP & Lateral (Sample Template)\n\n" +
      "TECHNIQUE:\nAnteroposterior and lateral radiographs of the cervical spine.\n\n" +
      "FINDINGS:\nCervical lordosis is maintained. Vertebral alignment is intact along the anterior, posterior, and spinolaminar lines.\n" +
      "Vertebral body heights and intervertebral disc spaces are preserved. No fracture, subluxation, or osteolytic lesion is identified.\n" +
      "Prevertebral soft tissue shadow is within normal limits.\n\n" +
      "IMPRESSION:\nNormal cervical spine radiographs. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-xray-lspine",
    kind: "normal",
    modality: "xray",
    title: "Lumbosacral Spine X-Ray AP & Lateral",
    content:
      "EXAMINATION: Lumbosacral Spine X-Ray AP & Lateral (Sample Template)\n\n" +
      "TECHNIQUE:\nAnteroposterior and lateral radiographs of the lumbosacral spine.\n\n" +
      "FINDINGS:\nLumbar lordosis and vertebral body alignment are maintained. No spondylolisthesis is seen.\n" +
      "Vertebral body heights, pedicles, and intervertebral disc spaces are well preserved.\n" +
      "No acute compression fracture or focal lytic/sclerotic bone lesion. Visualized sacroiliac joints are normal.\n\n" +
      "IMPRESSION:\nNormal lumbosacral spine radiographs. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-xray-pelvis",
    kind: "normal",
    modality: "xray",
    title: "Pelvis with Both Hips X-Ray AP",
    content:
      "EXAMINATION: Pelvis with Both Hips X-Ray AP (Sample Template)\n\n" +
      "TECHNIQUE:\nAnteroposterior radiograph of the pelvis including both hip joints.\n\n" +
      "FINDINGS:\nBoth femoral heads are spherical and normally seated within the acetabular fossae.\n" +
      "Bilateral hip joint spaces are symmetrical and preserved with smooth articular margins.\n" +
      "Shenton's arcs are intact bilaterally. No fracture or dislocation of the pelvic ring, pubic rami, or proximal femora.\n" +
      "Sacroiliac joints and pubic symphysis are unremarkable.\n\n" +
      "IMPRESSION:\nNormal radiograph of the pelvis and both hips. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-xray-knee",
    kind: "normal",
    modality: "xray",
    title: "Knee Joint X-Ray AP & Lateral",
    content:
      "EXAMINATION: Knee Joint X-Ray (Sample Template)\n\n" +
      "TECHNIQUE:\nAnteroposterior and lateral views of the knee joint.\n\n" +
      "FINDINGS:\nVisualized distal femur, proximal tibia, fibula, and patella demonstrate normal bone density and trabecular pattern.\n" +
      "No fracture, dislocation, or focal osseous lesion is identified.\n" +
      "Medial, lateral, and patellofemoral joint spaces are well preserved without osteophytosis.\n" +
      "Surrounding soft tissues are unremarkable with no suprapatellar joint effusion.\n\n" +
      "IMPRESSION:\nNormal knee radiograph. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-xray-hand",
    kind: "normal",
    modality: "xray",
    title: "Hand & Wrist X-Ray AP & Oblique",
    content:
      "EXAMINATION: Hand & Wrist X-Ray (Sample Template)\n\n" +
      "TECHNIQUE:\nAnteroposterior and oblique radiographs of the hand and wrist.\n\n" +
      "FINDINGS:\nVisualized carpal bones, metacarpals, phalanges, and distal radius and ulna show normal alignment and mineralization.\n" +
      "No acute fracture, dislocation, or periosteal reaction is seen.\n" +
      "Joint spaces are preserved with smooth articular surfaces. Soft tissues are normal without radiopaque foreign body.\n\n" +
      "IMPRESSION:\nNormal hand and wrist radiographs. [Sample placeholder — verify against institutional protocol.]",
  },

  // ===================== X-RAY POSITIVE (5) =====================
  {
    id: "sample-pos-xray-pneumonia",
    kind: "positive",
    modality: "xray",
    title: "Chest X-Ray — Right Lower Zone Consolidation",
    content:
      "EXAMINATION: Chest X-Ray PA View (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nFrontal posteroanterior chest radiograph in inspiration.\n\n" +
      "FINDINGS:\nPatchy airspace opacity with air bronchograms is noted in the right lower lung zone.\n" +
      "The left lung field is clear. No pneumothorax or significant pleural effusion is seen.\n" +
      "Cardiomediastinal silhouette and left costophrenic angle are normal. Visualized bony thorax is intact.\n\n" +
      "IMPRESSION:\nRight lower zone consolidation, consistent with infective etiology/pneumonia in appropriate clinical context. Clinical correlation recommended.",
  },
  {
    id: "sample-pos-xray-effusion",
    kind: "positive",
    modality: "xray",
    title: "Chest X-Ray — Bilateral Pleural Effusion",
    content:
      "EXAMINATION: Chest X-Ray PA View (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nFrontal posteroanterior chest radiograph.\n\n" +
      "FINDINGS:\nBlunting of both costophrenic angles with homogeneous basal opacities demonstrating a meniscus sign, right greater than left, suggestive of bilateral pleural effusion.\n" +
      "Upper lung zones appear clear. Cardiomediastinal silhouette is mildly prominent.\n" +
      "No pneumothorax is seen. Visualized bony thorax is unremarkable.\n\n" +
      "IMPRESSION:\nBilateral pleural effusion (right > left). Recommend clinical correlation and ultrasound evaluation if diagnostic/therapeutic tapping is planned.",
  },
  {
    id: "sample-pos-xray-pneumoperitoneum",
    kind: "positive",
    modality: "xray",
    title: "Abdomen X-Ray — Pneumoperitoneum (Hollow Viscus Perforation)",
    content:
      "EXAMINATION: Erect Chest / Abdomen X-Ray (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nErect anteroposterior radiograph of the upper abdomen and diaphragmatic domes.\n\n" +
      "FINDINGS:\nCrescentic lucency representing free intraperitoneal air is seen beneath the right dome of the diaphragm.\n" +
      "Bowel loops show mild gaseous distension. No radiopaque calculus is seen.\n" +
      "Visualized osseous structures are unremarkable.\n\n" +
      "IMPRESSION:\nPneumoperitoneum (free air under the right hemidiaphragm), suggestive of hollow viscus perforation. Urgent surgical correlation advised.",
  },
  {
    id: "sample-pos-xray-colles",
    kind: "positive",
    modality: "xray",
    title: "Wrist X-Ray — Distal Radius Fracture (Colles' Type)",
    content:
      "EXAMINATION: Wrist X-Ray AP & Lateral (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nAnteroposterior and lateral radiographs of the wrist.\n\n" +
      "FINDINGS:\nTransverse fracture of the distal radial metaphysis with dorsal angulation and mild impaction of the distal fragment.\n" +
      "Ulnar styloid process appears intact. Carpal alignment is preserved.\n" +
      "Mild overlying dorsal soft tissue swelling is noted.\n\n" +
      "IMPRESSION:\nDistal radius metaphyseal fracture with dorsal angulation (Colles' pattern). Orthopedic correlation advised.",
  },
  {
    id: "sample-pos-xray-knee-oa",
    kind: "positive",
    modality: "xray",
    title: "Knee X-Ray — Medial Compartment Osteoarthritis",
    content:
      "EXAMINATION: Knee Joint X-Ray AP & Lateral (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nWeight-bearing anteroposterior and lateral radiographs of the knee.\n\n" +
      "FINDINGS:\nAsymmetric narrowing of the medial femorotibial joint space with marginal osteophytes, subchondral sclerosis, and mild tibial spiking.\n" +
      "Lateral femorotibial and patellofemoral compartments show mild degenerative changes.\n" +
      "No acute fracture or dislocation is identified.\n\n" +
      "IMPRESSION:\nDegenerative osteoarthritis of the knee predominantly involving the medial femorotibial compartment.",
  },

  // ===================== USG & DOPPLER NORMAL (8) =====================
  {
    id: "sample-usg-whole-abdomen",
    kind: "normal",
    modality: "usg",
    title: "USG Whole Abdomen",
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
    content:
      "EXAMINATION: Ultrasound of Neck & Thyroid Gland (Sample Template)\n\n" +
      "TECHNIQUE:\nHigh-frequency linear-array ultrasound and color Doppler examination of the thyroid gland and cervical lymph nodes.\n\n" +
      "FINDINGS:\nBoth lobes of the thyroid gland and isthmus are normal in size and homogeneous parenchymal echotexture. No focal nodule is identified.\n" +
      "Color Doppler demonstrates normal parenchymal vascularity. No pathologically enlarged cervical lymph nodes are seen bilaterally.\n\n" +
      "IMPRESSION:\nNormal thyroid and neck ultrasound. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-usg-venous-doppler",
    kind: "normal",
    modality: "usg",
    title: "Lower Limb Venous Color Doppler",
    content:
      "EXAMINATION: Lower Limb Venous Color Doppler (Sample Template)\n\n" +
      "TECHNIQUE:\nB-mode compression ultrasonography, color flow, and spectral Doppler assessment of the deep and superficial venous systems.\n\n" +
      "FINDINGS:\nCommon femoral, superficial femoral, deep femoral, popliteal, and visualized calf veins show normal luminal compressibility with no echogenic intraluminal thrombus.\n" +
      "Spontaneous, phasic venous flow with normal respiratory variation and augmentation on distal compression is demonstrated. Saphenofemoral and saphenopopliteal junctions are competent.\n\n" +
      "IMPRESSION:\nNo sonographic evidence of deep vein thrombosis or venous insufficiency. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-usg-arterial-doppler",
    kind: "normal",
    modality: "usg",
    title: "Lower Limb Arterial Color Doppler",
    content:
      "EXAMINATION: Lower Limb Arterial Color Doppler (Sample Template)\n\n" +
      "TECHNIQUE:\nB-mode, color flow, and spectral Doppler waveform evaluation of the lower limb arterial tree.\n\n" +
      "FINDINGS:\nCommon femoral, superficial femoral, popliteal, anterior tibial, posterior tibial, and dorsalis pedis arteries show normal luminal caliber and wall morphology without hemodynamically significant plaque or stenosis.\n" +
      "Normal triphasic spectral Doppler waveforms and peak systolic velocities are recorded throughout.\n\n" +
      "IMPRESSION:\nNormal lower limb arterial Doppler study. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-usg-carotid-doppler",
    kind: "normal",
    modality: "usg",
    title: "Carotid & Vertebral Color Doppler",
    content:
      "EXAMINATION: Carotid & Vertebral Artery Color Doppler (Sample Template)\n\n" +
      "TECHNIQUE:\nHigh-frequency B-mode, color, and pulsed-wave Doppler ultrasound of bilateral carotid and vertebral arteries.\n\n" +
      "FINDINGS:\nBilateral common carotid, carotid bulb, internal carotid, and external carotid arteries show normal intima-media thickness with no atherosclerotic plaque or luminal narrowing.\n" +
      "Peak systolic velocities and ICA/CCA velocity ratios are within normal limits bilaterally. Bilateral vertebral arteries demonstrate normal antegrade flow.\n\n" +
      "IMPRESSION:\nNormal bilateral carotid and vertebral Doppler study. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-usg-scrotal",
    kind: "normal",
    modality: "usg",
    title: "Scrotal & Testicular Ultrasound with Doppler",
    content:
      "EXAMINATION: Scrotal Ultrasound & Color Doppler (Sample Template)\n\n" +
      "TECHNIQUE:\nHigh-frequency linear ultrasonography and color Doppler of the scrotum.\n\n" +
      "FINDINGS:\nBoth testes are normal in size, shape, and homogeneous parenchymal echotexture with symmetrical color Doppler vascularity.\n" +
      "Both epididymides are normal in size and echogenicity. No hydrocele, spermatocele, or varicocele is demonstrated.\n\n" +
      "IMPRESSION:\nNormal scrotal ultrasound and Doppler study. [Sample placeholder — verify against institutional protocol.]",
  },

  // ===================== USG & DOPPLER POSITIVE (5) =====================
  {
    id: "sample-pos-usg-fatty-liver",
    kind: "positive",
    modality: "usg",
    title: "USG Abdomen — Fatty Liver & Cholelithiasis",
    content:
      "EXAMINATION: Ultrasound Whole Abdomen (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nReal-time gray-scale ultrasonography of the abdomen.\n\n" +
      "FINDINGS:\nLiver is mildly enlarged with diffuse increased parenchymal echogenicity and posterior acoustic attenuation, consistent with hepatic steatosis.\n" +
      "Gallbladder is distended and contains mobile echogenic calculi casting posterior acoustic shadowing; wall thickness is normal without pericholecystic fluid.\n" +
      "Common bile duct, pancreas, spleen, and bilateral kidneys appear normal.\n\n" +
      "IMPRESSION:\n1. Mild hepatomegaly with diffuse fatty infiltration (steatosis).\n2. Cholelithiasis without sonographic signs of acute cholecystitis.",
  },
  {
    id: "sample-pos-usg-cholecystitis",
    kind: "positive",
    modality: "usg",
    title: "USG Abdomen — Acute Calculous Cholecystitis",
    content:
      "EXAMINATION: Ultrasound Upper Abdomen (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nReal-time gray-scale and color Doppler sonography of the hepatobiliary system.\n\n" +
      "FINDINGS:\nGallbladder is distended with diffuse edematous wall thickening (5 mm), impacted calculus at the gallbladder neck, and minimal pericholecystic fluid.\n" +
      "Sonographic Murphy's sign is positive during transducer compression. Common bile duct is normal in caliber.\n" +
      "Liver, pancreas, and right kidney are unremarkable.\n\n" +
      "IMPRESSION:\nSonographic findings consistent with acute calculous cholecystitis. Urgent surgical correlation advised.",
  },
  {
    id: "sample-pos-usg-renal-stone",
    kind: "positive",
    modality: "usg",
    title: "USG KUB — Right Renal Calculus with Mild Hydronephrosis",
    content:
      "EXAMINATION: Ultrasound KUB Region (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nTransabdominal sonography of the kidneys, ureters, and urinary bladder.\n\n" +
      "FINDINGS:\nRight kidney shows an echogenic calculus measuring 8 mm in the lower pole calyx casting posterior acoustic shadowing, accompanied by mild pelvicalyceal dilatation.\n" +
      "Left kidney is normal in size and echogenicity with no calculus or hydronephrosis.\n" +
      "Urinary bladder is well distended with smooth walls.\n\n" +
      "IMPRESSION:\nRight renal calculus (8 mm) with mild right hydronephrosis.",
  },
  {
    id: "sample-pos-usg-appendicitis",
    kind: "positive",
    modality: "usg",
    title: "USG Abdomen — Acute Appendicitis",
    content:
      "EXAMINATION: Ultrasound Right Iliac Fossa (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nGraded-compression high-frequency linear ultrasonography of the right iliac fossa.\n\n" +
      "FINDINGS:\nA blind-ending, non-compressible, aperistaltic tubular structure (appendix) measuring 9.5 mm in outer diameter is seen in the right iliac fossa.\n" +
      "Surrounded by echogenic, inflamed mesenteric fat and minimal free fluid. Increased mural hyperemia is seen on color Doppler.\n\n" +
      "IMPRESSION:\nSonographic features consistent with acute appendicitis. Surgical evaluation recommended.",
  },
  {
    id: "sample-pos-usg-dvt",
    kind: "positive",
    modality: "usg",
    title: "Lower Limb Venous Doppler — Acute Deep Vein Thrombosis (DVT)",
    content:
      "EXAMINATION: Lower Limb Venous Color Doppler (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nB-mode compression and color Doppler evaluation of the deep venous system.\n\n" +
      "FINDINGS:\nThe superficial femoral and popliteal veins are distended, non-compressible, and filled with hypoechoic intraluminal thrombus.\n" +
      "Complete absence of color flow and spectral Doppler signal is demonstrated in the affected segments.\n" +
      "Common femoral vein shows partial compressibility.\n\n" +
      "IMPRESSION:\nAcute deep vein thrombosis involving the femoropopliteal venous segment.",
  },

  // ===================== CT SCAN NORMAL (8) =====================
  {
    id: "sample-ct-brain-plain",
    kind: "normal",
    modality: "ct",
    title: "CT Brain Plain (NCCT Head)",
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
    content:
      "EXAMINATION: CT Thorax / Chest (Sample Template)\n\n" +
      "TECHNIQUE:\nVolumetric helical CT scan of the chest with lung and mediastinal window reconstructions.\n\n" +
      "FINDINGS:\nBoth lung fields demonstrate normal aeration with no consolidation, ground-glass opacity, nodule, or mass.\n" +
      "Trachea and major bronchi are patent. No pleural effusion or pneumothorax.\n" +
      "Heart size and mediastinal vessels are normal without significant lymphadenopathy.\n\n" +
      "IMPRESSION:\nNormal CT study of the thorax. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-ct-hrct-chest",
    kind: "normal",
    modality: "ct",
    title: "HRCT Thorax (High-Resolution CT Chest)",
    content:
      "EXAMINATION: High-Resolution CT (HRCT) Thorax (Sample Template)\n\n" +
      "TECHNIQUE:\nThin-section volumetric high-resolution CT of the thorax reconstructed in lung and mediastinal algorithms.\n\n" +
      "FINDINGS:\nLung parenchyma demonstrates normal attenuation without interlobular septal thickening, honeycombing, bronchiectasis, or ground-glass opacity.\n" +
      "No centrilobular nodules or air trapping. Pleural surfaces are smooth with no effusion.\n" +
      "Central airways are patent and mediastinal structures appear unremarkable.\n\n" +
      "IMPRESSION:\nNormal HRCT study of the thorax with no interstitial lung disease. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-ct-abdomen-pelvis",
    kind: "normal",
    modality: "ct",
    title: "CT Abdomen & Pelvis",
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
    content:
      "EXAMINATION: Non-Contrast CT KUB (Sample Template)\n\n" +
      "TECHNIQUE:\nLow-dose non-contrast helical CT from the upper poles of the kidneys to the pubic symphysis.\n\n" +
      "FINDINGS:\nBoth kidneys are normal in size and attenuation with no renal calculus or perinephric stranding.\n" +
      "No hydroureteronephrosis or ureteric calculus is identified along either ureter. Urinary bladder is unremarkable.\n\n" +
      "IMPRESSION:\nNormal non-contrast CT KUB with no urolithiasis. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-ct-cspine",
    kind: "normal",
    modality: "ct",
    title: "CT Cervical Spine (Trauma / Plain)",
    content:
      "EXAMINATION: Non-Contrast CT Cervical Spine (Sample Template)\n\n" +
      "TECHNIQUE:\nThin-section axial helical CT of the cervical spine with sagittal and coronal bone reconstructions.\n\n" +
      "FINDINGS:\nCraniocervical junction (C1-C2) and subaxial cervical spine alignment are normal.\n" +
      "No acute fracture, subluxation, or facet joint dislocation is seen. Prevertebral soft tissues are normal in thickness.\n\n" +
      "IMPRESSION:\nNo acute osseous injury or malalignment of the cervical spine. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-ct-angio-brain",
    kind: "normal",
    modality: "ct",
    title: "CT Angiography Brain (Circle of Willis)",
    content:
      "EXAMINATION: CT Angiography of Brain & Neck Vessels (Sample Template)\n\n" +
      "TECHNIQUE:\nIV contrast-enhanced CT angiography with MIP and 3D volume-rendered reconstructions.\n\n" +
      "FINDINGS:\nBilateral internal carotid, anterior cerebral, middle cerebral, posterior cerebral, and basilar arteries opacify normally.\n" +
      "No intracranial aneurysm, arteriovenous malformation, or large-vessel occlusion/stenosis is identified.\n\n" +
      "IMPRESSION:\nNormal CT angiogram of the intracranial vasculature. [Sample placeholder — verify against institutional protocol.]",
  },

  // ===================== CT SCAN POSITIVE (5) =====================
  {
    id: "sample-pos-ct-sinusitis",
    kind: "positive",
    modality: "ct",
    title: "CT PNS — Bilateral Maxillary Sinusitis",
    content:
      "EXAMINATION: CT Paranasal Sinuses (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nHigh-resolution non-contrast CT scan of the paranasal sinuses in multiplanar reconstructions.\n\n" +
      "FINDINGS:\nCircumferential mucosal thickening with partial opacification is noted in both maxillary sinuses, causing narrowing of the ostiomeatal complexes.\n" +
      "Frontal, ethmoid, and sphenoid sinuses are well aerated. Bony sinus walls are intact.\n\n" +
      "IMPRESSION:\nBilateral maxillary sinusitis with ostiomeatal unit narrowing.",
  },
  {
    id: "sample-pos-ct-mca-infarct",
    kind: "positive",
    modality: "ct",
    title: "NCCT Brain — Acute Right MCA Territorial Infarct",
    content:
      "EXAMINATION: Non-Contrast CT Brain (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nAxial non-contrast helical CT scans of the brain.\n\n" +
      "FINDINGS:\nIll-defined hypoattenuation with loss of gray-white matter differentiation and sulcal effacement involving the right frontoparietal cortex and insular ribbon (right MCA territory).\n" +
      "Mild mass effect on the right lateral ventricle with 3 mm leftward midline shift. No acute parenchymal hemorrhage.\n\n" +
      "IMPRESSION:\nAcute right middle cerebral artery (MCA) territorial ischemic infarct with mild mass effect.",
  },
  {
    id: "sample-pos-ct-ich",
    kind: "positive",
    modality: "ct",
    title: "NCCT Brain — Acute Left Basal Ganglia Hemorrhage",
    content:
      "EXAMINATION: Non-Contrast CT Brain (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nAxial non-contrast helical CT scans of the brain.\n\n" +
      "FINDINGS:\nWell-defined hyperdense acute hematoma measuring 32 × 24 mm in the left putamen/basal ganglia with mild surrounding perilesional edema.\n" +
      "Mass effect effacing the left lateral ventricle with 4 mm rightward midline shift. No intraventricular extension.\n\n" +
      "IMPRESSION:\nAcute left basal ganglia intracerebral hemorrhage with mild mass effect and midline shift. Urgent neurosurgical/neurology correlation.",
  },
  {
    id: "sample-pos-ct-ureteric-stone",
    kind: "positive",
    modality: "ct",
    title: "CT KUB — Right Distal Ureteric Calculus with Hydroureteronephrosis",
    content:
      "EXAMINATION: Non-Contrast CT KUB (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nLow-dose non-contrast helical CT of the kidneys, ureters, and bladder.\n\n" +
      "FINDINGS:\nA 6 mm hyperdense calculus is seen in the right distal ureter near the vesicoureteric junction, causing mild-to-moderate upstream hydroureteronephrosis and mild perinephric fat stranding.\n" +
      "Left kidney and ureter are unremarkable. Urinary bladder is normal.\n\n" +
      "IMPRESSION:\nObstructing 6 mm right vesicoureteric junction calculus with upstream right hydroureteronephrosis.",
  },
  {
    id: "sample-pos-ct-pe",
    kind: "positive",
    modality: "ct",
    title: "CTPA Chest — Acute Bilateral Pulmonary Embolism",
    content:
      "EXAMINATION: CT Pulmonary Angiography (CTPA) (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nIV contrast-enhanced pulmonary arterial phase helical CT of the thorax.\n\n" +
      "FINDINGS:\nIntraluminal low-attenuation filling defects are identified within the right main pulmonary artery extending into lobar/segmental branches, and within the left lower lobe segmental pulmonary arteries.\n" +
      "RV/LV ratio is borderline (approx. 1.0). Mild subsegmental atelectasis at the right lung base; no large pleural effusion.\n\n" +
      "IMPRESSION:\nAcute bilateral pulmonary thromboembolism. Immediate clinical correlation recommended.",
  },

  // ===================== MRI NORMAL (8) =====================
  {
    id: "sample-mri-brain-plain",
    kind: "normal",
    modality: "mri",
    title: "MRI Brain Plain",
    content:
      "EXAMINATION: MRI Brain Without Contrast (Sample Template)\n\n" +
      "TECHNIQUE:\nMultiplanar T1W, T2W, FLAIR, DWI/ADC, and SWI/GRE sequences of the brain.\n\n" +
      "FINDINGS:\nCerebral hemispheres, basal ganglia, thalami, brainstem, and cerebellum demonstrate normal signal intensity.\n" +
      "No area of restricted diffusion on DWI/ADC. No intracranial hemorrhage on SWI/GRE.\n" +
      "No space-occupying lesion, mass effect, or midline shift. Major intracranial flow voids are preserved.\n\n" +
      "IMPRESSION:\nNormal MRI examination of the brain. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-mri-cspine",
    kind: "normal",
    modality: "mri",
    title: "MRI Cervical Spine",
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
    content:
      "EXAMINATION: MRI Shoulder Joint (Sample Template)\n\n" +
      "TECHNIQUE:\nOblique coronal, oblique sagittal, and axial PD fat-saturated, T1W, and T2W sequences of the shoulder.\n\n" +
      "FINDINGS:\nRotator cuff tendons (supraspinatus, infraspinatus, subscapularis, teres minor) are intact with normal signal.\n" +
      "Long head of biceps tendon and glenoid labrum are intact. No subacromial-subdeltoid bursal fluid.\n\n" +
      "IMPRESSION:\nNormal MRI study of the shoulder joint. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-mri-mrcp",
    kind: "normal",
    modality: "mri",
    title: "MRI MRCP (Magnetic Resonance Cholangiopancreatography)",
    content:
      "EXAMINATION: MRCP (Sample Template)\n\n" +
      "TECHNIQUE:\nHeavily T2-weighted 2D and 3D respiratory-triggered MRCP sequences of the biliary and pancreatic ductal systems.\n\n" +
      "FINDINGS:\nIntrahepatic biliary radicals are not dilated. Common hepatic duct and common bile duct show normal caliber without intraluminal filling defect or stricture.\n" +
      "Gallbladder is distended with clear lumen and normal wall thickness. Main pancreatic duct is normal in caliber.\n\n" +
      "IMPRESSION:\nNormal MRCP study with no biliary dilatation or choledocholithiasis. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-mri-pelvis",
    kind: "normal",
    modality: "mri",
    title: "MRI Pelvis (Gynecological / Female)",
    content:
      "EXAMINATION: MRI Pelvis (Sample Template)\n\n" +
      "TECHNIQUE:\nMultiplanar T2W, T1W, and DWI/ADC sequences of the pelvis.\n\n" +
      "FINDINGS:\nUterus is normal in size and anteverted with preserved zonal anatomy and normal endometrial thickness.\n" +
      "Both ovaries show normal morphology and follicular activity without adnexal mass. Urinary bladder and rectum are unremarkable; no pelvic lymphadenopathy or free fluid.\n\n" +
      "IMPRESSION:\nNormal MRI study of the female pelvis. [Sample placeholder — verify against institutional protocol.]",
  },
  {
    id: "sample-mri-mrv",
    kind: "normal",
    modality: "mri",
    title: "MRI Brain with MR Venography (MRV)",
    content:
      "EXAMINATION: MRI Brain & MR Venography (Sample Template)\n\n" +
      "TECHNIQUE:\nMultiplanar brain MRI sequences with 2D time-of-flight (TOF) MR venography.\n\n" +
      "FINDINGS:\nBrain parenchyma demonstrates normal signal intensity without acute infarct or hemorrhage.\n" +
      "Superior sagittal sinus, straight sinus, torcula, and bilateral transverse and sigmoid sinuses show normal flow-related signal enhancement without filling defect.\n\n" +
      "IMPRESSION:\nNormal MRI brain and MR venogram with no dural venous sinus thrombosis. [Sample placeholder — verify against institutional protocol.]",
  },

  // ===================== MRI POSITIVE (5) =====================
  {
    id: "sample-pos-mri-disc",
    kind: "positive",
    modality: "mri",
    title: "MRI Lumbar Spine — L4-L5 Posterocentral Disc Protrusion",
    content:
      "EXAMINATION: MRI Lumbosacral Spine (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nSagittal T1W, T2W, STIR and axial T2W sequences of the lumbar spine.\n\n" +
      "FINDINGS:\nAt L4-L5 level, there is disc desiccation with a broad-based posterocentral disc protrusion indenting the anterior thecal sac and mildly narrowing bilateral lateral recesses.\n" +
      "Remaining lumbar intervertebral discs show preserved height and hydration. Conus medullaris terminates normally.\n\n" +
      "IMPRESSION:\nL4-L5 disc desiccation with posterocentral disc protrusion causing mild lateral recess narrowing. Correlate with radicular symptoms.",
  },
  {
    id: "sample-pos-mri-lacunar-infarct",
    kind: "positive",
    modality: "mri",
    title: "MRI Brain — Acute Left Corona Radiata Lacunar Infarct",
    content:
      "EXAMINATION: MRI Brain Without Contrast (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nMultiplanar T1W, T2W, FLAIR, DWI/ADC, and SWI sequences of the brain.\n\n" +
      "FINDINGS:\nA small focus of restricted diffusion (hyperintense on DWI, hypointense on ADC) measuring 8 × 6 mm is seen in the left corona radiata with mild corresponding FLAIR hyperintensity.\n" +
      "No intracranial hemorrhage on SWI. Remaining cerebral parenchyma, brainstem, and ventricles are unremarkable.\n\n" +
      "IMPRESSION:\nAcute lacunar ischemic infarct in the left corona radiata.",
  },
  {
    id: "sample-pos-mri-knee-meniscus",
    kind: "positive",
    modality: "mri",
    title: "MRI Knee — Medial Meniscal Tear & Moderate Joint Effusion",
    content:
      "EXAMINATION: MRI Knee Joint (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nMultiplanar PD fat-saturated, T1W, and T2W sequences of the knee.\n\n" +
      "FINDINGS:\nLinear hyperintense signal extending to the inferior articular surface of the posterior horn of the medial meniscus, consistent with an oblique tear.\n" +
      "ACL, PCL, MCL, and LCL are intact. Moderate suprapatellar joint effusion is present.\n\n" +
      "IMPRESSION:\n1. Tear of the posterior horn of the medial meniscus.\n2. Moderate knee joint effusion.",
  },
  {
    id: "sample-pos-mri-shoulder-tear",
    kind: "positive",
    modality: "mri",
    title: "MRI Shoulder — Full-Thickness Supraspinatus Tendon Tear",
    content:
      "EXAMINATION: MRI Shoulder Joint (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nOblique coronal, oblique sagittal, and axial PD fat-saturated, T1W, and T2W sequences.\n\n" +
      "FINDINGS:\nFull-thickness tear of the distal supraspinatus tendon near the greater tuberosity footprint with 10 mm medial retraction and fluid filling the tendon gap.\n" +
      "Mild subacromial-subdeltoid bursitis is seen. Infraspinatus, subscapularis, and long head of biceps tendons are intact.\n\n" +
      "IMPRESSION:\nFull-thickness distal supraspinatus tendon tear with mild subacromial-subdeltoid bursitis.",
  },
  {
    id: "sample-pos-mri-cspine-herniation",
    kind: "positive",
    modality: "mri",
    title: "MRI Cervical Spine — C5-C6 Disc Extrusion with Cord Indentation",
    content:
      "EXAMINATION: MRI Cervical Spine (Sample Positive Preset)\n\n" +
      "TECHNIQUE:\nSagittal T1W, T2W, STIR and axial T2W sequences of the cervical spine.\n\n" +
      "FINDINGS:\nAt C5-C6 level, there is a posterior central/paracentral disc extrusion effacing the anterior subarachnoid space and indenting the ventral cervical spinal cord with moderate central canal stenosis.\n" +
      "No focal intramedullary T2 cord hyperintensity/myelomalacia. Remaining cervical levels are unremarkable.\n\n" +
      "IMPRESSION:\nC5-C6 disc extrusion causing moderate central canal stenosis and ventral spinal cord indentation without myelomalacia.",
  },
];

export const OFFLINE_SAMPLE_LIBRARY: LibraryItem[] = RAW_CATALOG.map((item) => ({
  ...item,
  version: 1,
  is_system_sample: true,
  created_at: NOW_ISO,
  updated_at: NOW_ISO,
}));
