from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models import NormalTemplate, PositivePreset, TemplateRevision, User
from ..security import encrypt_sensitive, hash_password


SAMPLE_NORMAL_TEMPLATES: list[dict] = [
    # X-RAY
    {
        "id": "sample-xray-chest-pa",
        "modality": "xray",
        "title": "Chest X-Ray PA View",
        "content": (
            "EXAMINATION: Chest X-Ray PA View (Sample Template)\n\n"
            "TECHNIQUE:\n"
            "Frontal posteroanterior radiograph of the chest obtained in full inspiration.\n\n"
            "FINDINGS:\n"
            "The lung fields are clear bilaterally without focal consolidation, mass, or collapse.\n"
            "No pleural effusion or pneumothorax is seen. Both costophrenic angles are sharp.\n"
            "The cardiomediastinal silhouette is normal in size and contour (cardiothoracic ratio within normal limits).\n"
            "Both hila appear normal in size and density.\n"
            "The domes of the diaphragm are smooth and normal in position.\n"
            "The visualized bony thorax and soft tissues are unremarkable.\n\n"
            "IMPRESSION:\n"
            "Normal chest radiograph. [Sample placeholder — verify against institutional protocol before clinical sign-off.]"
        ),
    },
    {
        "id": "sample-xray-abdomen",
        "modality": "xray",
        "title": "Abdomen X-Ray Erect & Supine",
        "content": (
            "EXAMINATION: Abdomen X-Ray (Sample Template)\n\n"
            "TECHNIQUE:\n"
            "Supine and erect anteroposterior radiographs of the abdomen.\n\n"
            "FINDINGS:\n"
            "Bowel gas pattern is unremarkable with no abnormal small or large bowel dilatation.\n"
            "No multiple air-fluid levels or pneumoperitoneum under the domes of the diaphragm.\n"
            "No radiopaque calculus is seen along the expected course of the kidneys, ureters, or urinary bladder.\n"
            "Bilateral psoas shadows and preperitoneal fat planes are preserved.\n"
            "Visualized lumbar spine and pelvic bones show no acute bony abnormality.\n\n"
            "IMPRESSION:\n"
            "Unremarkable abdominal radiograph. [Sample placeholder — verify against institutional protocol.]"
        ),
    },
    {
        "id": "sample-xray-cspine",
        "modality": "xray",
        "title": "Cervical Spine X-Ray AP & Lateral",
        "content": (
            "EXAMINATION: Cervical Spine X-Ray AP & Lateral (Sample Template)\n\n"
            "TECHNIQUE:\n"
            "Anteroposterior and lateral radiographs of the cervical spine.\n\n"
            "FINDINGS:\n"
            "Cervical lordosis is maintained. Vertebral alignment is intact along the anterior, posterior, and spinolaminar lines.\n"
            "Vertebral body heights and intervertebral disc spaces are preserved.\n"
            "No fracture, subluxation, or osteolytic/osteoblastic lesion is identified.\n"
            "Prevertebral soft tissue shadow is within normal limits.\n\n"
            "IMPRESSION:\n"
            "Normal cervical spine radiographs. [Sample placeholder — verify against institutional protocol.]"
        ),
    },
    {
        "id": "sample-xray-knee",
        "modality": "xray",
        "title": "Knee Joint X-Ray AP & Lateral",
        "content": (
            "EXAMINATION: Knee Joint X-Ray (Sample Template)\n\n"
            "TECHNIQUE:\n"
            "Anteroposterior and lateral views of the knee joint.\n\n"
            "FINDINGS:\n"
            "Visualized distal femur, proximal tibia, fibula, and patella demonstrate normal bone density and trabecular pattern.\n"
            "No fracture, dislocation, or focal osseous lesion is identified.\n"
            "Medial, lateral, and patellofemoral joint spaces are well preserved.\n"
            "Articular margins are smooth without significant osteophytosis.\n"
            "Surrounding soft tissues are unremarkable with no suprapatellar joint effusion.\n\n"
            "IMPRESSION:\n"
            "Normal knee radiograph. [Sample placeholder — verify against institutional protocol.]"
        ),
    },
    {
        "id": "sample-xray-hand",
        "modality": "xray",
        "title": "Hand & Wrist X-Ray AP & Oblique",
        "content": (
            "EXAMINATION: Hand & Wrist X-Ray (Sample Template)\n\n"
            "TECHNIQUE:\n"
            "Anteroposterior and oblique radiographs of the hand and wrist.\n\n"
            "FINDINGS:\n"
            "Visualized carpal bones, metacarpals, phalanges, and distal radius and ulna show normal alignment and mineralization.\n"
            "No acute fracture, dislocation, or periosteal reaction is seen.\n"
            "Joint spaces are preserved with smooth articular surfaces.\n"
            "Visualized soft tissues are normal without radiopaque foreign body.\n\n"
            "IMPRESSION:\n"
            "Normal hand and wrist radiographs. [Sample placeholder — verify against institutional protocol.]"
        ),
    },
    # USG & DOPPLER
    {
        "id": "sample-usg-whole-abdomen",
        "modality": "usg",
        "title": "USG Whole Abdomen",
        "content": (
            "EXAMINATION: Ultrasound Whole Abdomen (Sample Template)\n\n"
            "TECHNIQUE:\n"
            "Real-time gray-scale and color Doppler sonography of the abdomen using curvilinear and linear transducers.\n\n"
            "FINDINGS:\n"
            "Liver is normal in size and echotexture with smooth margins. No focal hepatic lesion or intrahepatic biliary radical dilatation.\n"
            "Portal vein is normal in caliber with hepatopetal flow.\n"
            "Gallbladder is well distended with normal wall thickness and anechoic lumen; no calculus or pericholecystic fluid. Common bile duct is normal in caliber.\n"
            "Pancreas is normal in size and echotexture where visualized; pancreatic duct is not dilated.\n"
            "Spleen is normal in size and homogeneous in echotexture.\n"
            "Both kidneys are normal in size, shape, and cortical echogenicity with preserved corticomedullary differentiation. No calculus, mass, or hydronephrosis bilaterally.\n"
            "Urinary bladder is well distended with smooth walls and no intraluminal calculus or mass.\n"
            "No free fluid in the peritoneal cavity. No significant para-aortic or mesenteric lymphadenopathy.\n\n"
            "IMPRESSION:\n"
            "Normal ultrasound examination of the whole abdomen. [Sample placeholder — verify against institutional protocol.]"
        ),
    },
    {
        "id": "sample-usg-abdomen-pelvis",
        "modality": "usg",
        "title": "USG Abdomen & Pelvis",
        "content": (
            "EXAMINATION: Ultrasound Abdomen & Pelvis (Sample Template)\n\n"
            "TECHNIQUE:\n"
            "Transabdominal ultrasonography of the abdomen and pelvis.\n\n"
            "FINDINGS:\n"
            "Liver, gallbladder, biliary tree, pancreas, spleen, and bilateral kidneys demonstrate normal size, contour, and parenchymal echogenicity without focal lesion or calculus.\n"
            "Urinary bladder is distended with regular wall contour and clear lumen.\n"
            "Pelvic organs appear unremarkable with no free fluid in the pouch of Douglas or pelvis.\n"
            "No free intraperitoneal fluid or retroperitoneal lymphadenopathy is identified.\n\n"
            "IMPRESSION:\n"
            "Normal sonographic study of the abdomen and pelvis. [Sample placeholder — verify against institutional protocol.]"
        ),
    },
    {
        "id": "sample-usg-kub",
        "modality": "usg",
        "title": "USG KUB & Post-Void Residual",
        "content": (
            "EXAMINATION: Ultrasound KUB Region (Sample Template)\n\n"
            "TECHNIQUE:\n"
            "Sonographic evaluation of the kidneys, ureters, and urinary bladder with post-void assessment.\n\n"
            "FINDINGS:\n"
            "Right kidney is normal in size, position, and cortical echogenicity with preserved corticomedullary differentiation. No calculus or hydronephrosis.\n"
            "Left kidney is normal in size, position, and cortical echogenicity with preserved corticomedullary differentiation. No calculus or hydronephrosis.\n"
            "Neither ureter is dilated.\n"
            "Urinary bladder is well distended with smooth wall thickness and clear lumen. Post-void residual urine volume is minimal.\n\n"
            "IMPRESSION:\n"
            "Normal KUB ultrasound study. [Sample placeholder — verify against institutional protocol.]"
        ),
    },
    {
        "id": "sample-usg-thyroid",
        "modality": "usg",
        "title": "High-Resolution Thyroid Ultrasound",
        "content": (
            "EXAMINATION: Ultrasound of Neck & Thyroid Gland (Sample Template)\n\n"
            "TECHNIQUE:\n"
            "High-frequency linear-array ultrasound and color Doppler examination of the thyroid gland and cervical lymph node stations.\n\n"
            "FINDINGS:\n"
            "Both right and left lobes of the thyroid gland and the isthmus are normal in size, shape, and homogeneous parenchymal echotexture.\n"
            "No focal solid or cystic thyroid nodule is identified.\n"
            "Color Doppler demonstrates normal parenchymal vascularity.\n"
            "Submandibular and parotid salivary glands appear unremarkable.\n"
            "No pathologically enlarged cervical lymph nodes are seen bilaterally.\n\n"
            "IMPRESSION:\n"
            "Normal thyroid and neck ultrasound. [Sample placeholder — verify against institutional protocol.]"
        ),
    },
    {
        "id": "sample-usg-venous-doppler",
        "modality": "usg",
        "title": "Lower Limb Venous Color Doppler",
        "content": (
            "EXAMINATION: Lower Limb Venous Color Doppler (Sample Template)\n\n"
            "TECHNIQUE:\n"
            "B-mode compression ultrasonography, color flow, and spectral Doppler assessment of the deep and superficial venous systems.\n\n"
            "FINDINGS:\n"
            "Common femoral, superficial femoral, deep femoral, popliteal, and visualised tibial/peroneal veins show normal luminal compressibility with no echogenic intraluminal thrombus.\n"
            "Spontaneous, phasic venous flow with normal respiratory variation and augmentation on distal calf compression is demonstrated.\n"
            "Saphenofemoral and saphenopopliteal junctions are patent and competent.\n"
            "No subcutaneous edema or Baker's cyst is seen.\n\n"
            "IMPRESSION:\n"
            "No sonographic evidence of deep vein thrombosis or venous insufficiency. [Sample placeholder — verify against institutional protocol.]"
        ),
    },
    # CT SCAN
    {
        "id": "sample-ct-brain-plain",
        "modality": "ct",
        "title": "CT Brain Plain (NCCT Head)",
        "content": (
            "EXAMINATION: Non-Contrast CT Brain (Sample Template)\n\n"
            "TECHNIQUE:\n"
            "Axial non-contrast helical CT scans of the brain obtained from skull base to vertex with multiplanar reconstructions.\n\n"
            "FINDINGS:\n"
            "Cerebral parenchyma demonstrates normal attenuation with preserved gray-white matter differentiation.\n"
            "No acute intracranial hemorrhage, mass effect, or acute territorial infarction is evident.\n"
            "Brainstem, cerebellum, and basal ganglia appear unremarkable.\n"
            "Ventricular system, cortical sulci, and basal cisterns are normal in size and configuration with no midline shift.\n"
            "Visualized paranasal sinuses, mastoid air cells, and calvarium are intact.\n\n"
            "IMPRESSION:\n"
            "Normal non-contrast CT scan of the brain. [Sample placeholder — verify against institutional protocol.]"
        ),
    },
    {
        "id": "sample-ct-chest",
        "modality": "ct",
        "title": "CT Chest",
        "content": (
            "EXAMINATION: CT Thorax / Chest (Sample Template)\n\n"
            "TECHNIQUE:\n"
            "Volumetric helical CT scan of the chest with lung and mediastinal window reconstructions.\n\n"
            "FINDINGS:\n"
            "Both lung fields demonstrate normal aeration with no consolidation, ground-glass opacity, nodule, or mass.\n"
            "Trachea and major bronchi are patent.\n"
            "No pleural effusion, pleural thickening, or pneumothorax is noted.\n"
            "Heart size is normal with no pericardial effusion. Mediastinal major vessels and structures are unremarkable.\n"
            "No significant mediastinal or hilar lymphadenopathy is seen.\n"
            "Visualized thoracic spine, ribs, and chest wall are unremarkable.\n\n"
            "IMPRESSION:\n"
            "Normal CT study of the thorax. [Sample placeholder — verify against institutional protocol.]"
        ),
    },
    {
        "id": "sample-ct-abdomen-pelvis",
        "modality": "ct",
        "title": "CT Abdomen & Pelvis",
        "content": (
            "EXAMINATION: CT Abdomen & Pelvis (Sample Template)\n\n"
            "TECHNIQUE:\n"
            "Helical CT acquisition of the abdomen and pelvis with multiplanar coronal and sagittal reformats.\n\n"
            "FINDINGS:\n"
            "Liver, gallbladder, biliary system, spleen, pancreas, and bilateral adrenal glands show normal morphology and attenuation without focal lesion.\n"
            "Both kidneys are normal in size and contour with no calculus or hydronephrosis.\n"
            "Bowel loops demonstrate normal caliber and wall thickness without obstruction or inflammatory stranding.\n"
            "No free intraperitoneal air or free fluid. No pathologically enlarged retroperitoneal or pelvic lymph nodes.\n"
            "Visualized abdominal aorta and osseous structures are unremarkable.\n\n"
            "IMPRESSION:\n"
            "Unremarkable CT abdomen and pelvis. [Sample placeholder — verify against institutional protocol.]"
        ),
    },
    {
        "id": "sample-ct-pns",
        "modality": "ct",
        "title": "CT Paranasal Sinuses (PNS)",
        "content": (
            "EXAMINATION: CT Paranasal Sinuses (Sample Template)\n\n"
            "TECHNIQUE:\n"
            "High-resolution non-contrast CT scan of the paranasal sinuses in axial, coronal, and sagittal planes.\n\n"
            "FINDINGS:\n"
            "Frontal, ethmoid, sphenoid, and bilateral maxillary sinuses are well pneumatized and clear without mucosal thickening or fluid levels.\n"
            "Ostiomeatal complexes are patent bilaterally.\n"
            "Nasal septum is central; nasal turbinates appear normal.\n"
            "Visualized lamina papyracea, cribriform plate, and orbital walls are intact.\n\n"
            "IMPRESSION:\n"
            "Normal CT study of the paranasal sinuses. [Sample placeholder — verify against institutional protocol.]"
        ),
    },
    {
        "id": "sample-ct-kub",
        "modality": "ct",
        "title": "CT KUB (Non-Contrast)",
        "content": (
            "EXAMINATION: Non-Contrast CT KUB (Sample Template)\n\n"
            "TECHNIQUE:\n"
            "Low-dose non-contrast helical CT from the upper poles of the kidneys to the pubic symphysis.\n\n"
            "FINDINGS:\n"
            "Both kidneys are normal in size, position, and attenuation with no renal calculus, mass, or perinephric fat stranding.\n"
            "No hydroureteronephrosis or ureteric calculus is identified along either ureteric course.\n"
            "Urinary bladder is distended with regular wall thickness and no intraluminal calculus.\n"
            "No free intraperitoneal fluid or acute intra-abdominal abnormality is seen in the visualized scan range.\n\n"
            "IMPRESSION:\n"
            "Normal non-contrast CT KUB with no urolithiasis. [Sample placeholder — verify against institutional protocol.]"
        ),
    },
    # MRI
    {
        "id": "sample-mri-brain-plain",
        "modality": "mri",
        "title": "MRI Brain Plain",
        "content": (
            "EXAMINATION: MRI Brain Without Contrast (Sample Template)\n\n"
            "TECHNIQUE:\n"
            "Multiplanar T1W, T2W, FLAIR, DWI/ADC, and SWI/GRE sequences of the brain.\n\n"
            "FINDINGS:\n"
            "Cerebral hemispheres, basal ganglia, thalami, brainstem, and cerebellum demonstrate normal signal intensity and morphology.\n"
            "No area of restricted diffusion on DWI/ADC to suggest acute infarction.\n"
            "No intracranial hemorrhage or susceptibility artifact on SWI/GRE.\n"
            "No space-occupying lesion, mass effect, or midline shift.\n"
            "Ventricular system, cortical sulci, and basal cisterns are normal. Major intracranial flow voids are preserved.\n"
            "Visualized orbits, pituitary fossa, and paranasal sinuses are unremarkable.\n\n"
            "IMPRESSION:\n"
            "Normal MRI examination of the brain. [Sample placeholder — verify against institutional protocol.]"
        ),
    },
    {
        "id": "sample-mri-cspine",
        "modality": "mri",
        "title": "MRI Cervical Spine",
        "content": (
            "EXAMINATION: MRI Cervical Spine (Sample Template)\n\n"
            "TECHNIQUE:\n"
            "Sagittal T1W, T2W, STIR and axial T2W sequences of the cervical spine.\n\n"
            "FINDINGS:\n"
            "Cervical lordosis and vertebral alignment are preserved.\n"
            "Vertebral bodies show normal height and marrow signal intensity without compression fracture or focal marrow lesion.\n"
            "Intervertebral discs demonstrate normal hydration and height without significant disc herniation, spinal canal stenosis, or neural foraminal narrowing.\n"
            "Cervical spinal cord is normal in caliber and signal intensity with no cord compression or myelomalacia.\n"
            "Craniocervical junction and paravertebral soft tissues are unremarkable.\n\n"
            "IMPRESSION:\n"
            "Normal MRI study of the cervical spine. [Sample placeholder — verify against institutional protocol.]"
        ),
    },
    {
        "id": "sample-mri-lspine",
        "modality": "mri",
        "title": "MRI Lumbar Spine",
        "content": (
            "EXAMINATION: MRI Lumbosacral Spine (Sample Template)\n\n"
            "TECHNIQUE:\n"
            "Sagittal T1W, T2W, STIR and axial T1W/T2W sequences of the lumbar spine.\n\n"
            "FINDINGS:\n"
            "Lumbar lordosis and vertebral alignment are normal.\n"
            "Vertebral bodies show normal height and bone marrow signal.\n"
            "Intervertebral discs at L1-L2 through L5-S1 maintain normal height and signal intensity without disc protrusion, extrusion, or canal stenosis.\n"
            "Bilateral neural foramina and facet joints are unremarkable.\n"
            "Conus medullaris terminates at a normal level with normal signal; cauda equina nerve roots are evenly distributed.\n"
            "Paraspinal soft tissues are normal.\n\n"
            "IMPRESSION:\n"
            "Normal MRI study of the lumbar spine. [Sample placeholder — verify against institutional protocol.]"
        ),
    },
    {
        "id": "sample-mri-knee",
        "modality": "mri",
        "title": "MRI Knee Joint",
        "content": (
            "EXAMINATION: MRI Knee Joint (Sample Template)\n\n"
            "TECHNIQUE:\n"
            "Multiplanar PD fat-saturated, T1W, and T2W sequences of the knee.\n\n"
            "FINDINGS:\n"
            "Anterior and posterior cruciate ligaments are intact with normal course and signal.\n"
            "Medial and lateral collateral ligament complexes are intact.\n"
            "Medial and lateral menisci show normal morphology and uniform low signal without tear.\n"
            "Articular cartilage of the medial, lateral, and patellofemoral compartments is preserved.\n"
            "Extensor mechanism including quadriceps and patellar tendons is intact. Visualized bone marrow is normal without bone contusion or fracture.\n"
            "No significant joint effusion or Baker's cyst.\n\n"
            "IMPRESSION:\n"
            "Normal MRI study of the knee joint. [Sample placeholder — verify against institutional protocol.]"
        ),
    },
    {
        "id": "sample-mri-shoulder",
        "modality": "mri",
        "title": "MRI Shoulder Joint",
        "content": (
            "EXAMINATION: MRI Shoulder Joint (Sample Template)\n\n"
            "TECHNIQUE:\n"
            "Oblique coronal, oblique sagittal, and axial PD fat-saturated, T1W, and T2W sequences of the shoulder.\n\n"
            "FINDINGS:\n"
            "Rotator cuff tendons (supraspinatus, infraspinatus, subscapularis, and teres minor) are intact with normal signal and insertion.\n"
            "Long head of biceps tendon is normally located within the bicipital groove.\n"
            "Glenoid labrum and glenohumeral articular cartilage are intact.\n"
            "Acromioclavicular joint and subacromial-subdeltoid bursa are unremarkable without bursal fluid.\n"
            "Visualized osseous structures show normal marrow signal.\n\n"
            "IMPRESSION:\n"
            "Normal MRI study of the shoulder joint. [Sample placeholder — verify against institutional protocol.]"
        ),
    },
]

SAMPLE_POSITIVE_PRESETS: list[dict] = [
    {
        "id": "sample-pos-xray-pneumonia",
        "modality": "xray",
        "title": "Chest X-Ray — Right Lower Zone Consolidation (Sample)",
        "content": (
            "EXAMINATION: Chest X-Ray PA View (Sample Positive Preset)\n\n"
            "TECHNIQUE:\n"
            "Frontal posteroanterior chest radiograph in inspiration.\n\n"
            "FINDINGS:\n"
            "Patchy airspace opacity with air bronchograms is noted in the right lower lung zone.\n"
            "The left lung field is clear. No pneumothorax or significant pleural effusion is seen.\n"
            "Cardiomediastinal silhouette and left costophrenic angle are normal.\n"
            "Visualized bony thorax is intact.\n\n"
            "IMPRESSION:\n"
            "Right lower zone consolidation, consistent with infective etiology/pneumonia in appropriate clinical context. Clinical correlation recommended."
        ),
    },
    {
        "id": "sample-pos-usg-fatty-liver",
        "modality": "usg",
        "title": "USG Abdomen — Hepatomegaly with Fatty Liver & Cholelithiasis (Sample)",
        "content": (
            "EXAMINATION: Ultrasound Whole Abdomen (Sample Positive Preset)\n\n"
            "TECHNIQUE:\n"
            "Real-time gray-scale ultrasonography of the abdomen.\n\n"
            "FINDINGS:\n"
            "Liver is mildly enlarged with diffuse increased parenchymal echogenicity and posterior acoustic attenuation, consistent with hepatic steatosis.\n"
            "Gallbladder is distended and contains mobile echogenic calculi casting posterior acoustic shadowing; wall thickness is normal without pericholecystic fluid.\n"
            "Common bile duct, pancreas, spleen, and bilateral kidneys appear normal.\n"
            "No free intraperitoneal fluid.\n\n"
            "IMPRESSION:\n"
            "1. Mild hepatomegaly with diffuse fatty infiltration (steatosis).\n"
            "2. Cholelithiasis without sonographic signs of acute cholecystitis."
        ),
    },
    {
        "id": "sample-pos-ct-sinusitis",
        "modality": "ct",
        "title": "CT PNS — Bilateral Maxillary Sinusitis (Sample)",
        "content": (
            "EXAMINATION: CT Paranasal Sinuses (Sample Positive Preset)\n\n"
            "TECHNIQUE:\n"
            "High-resolution non-contrast CT scan of the paranasal sinuses in multiplanar reconstructions.\n\n"
            "FINDINGS:\n"
            "Circumferential mucosal thickening with partial opacification is noted in both maxillary sinuses, causing narrowing of the ostiomeatal complexes.\n"
            "Frontal, ethmoid, and sphenoid sinuses are well aerated.\n"
            "Nasal septum is midline; bony sinus walls are intact without erosion.\n\n"
            "IMPRESSION:\n"
            "Bilateral maxillary sinusitis with ostiomeatal unit narrowing."
        ),
    },
    {
        "id": "sample-pos-mri-disc",
        "modality": "mri",
        "title": "MRI Lumbar Spine — L4-L5 Posterocentral Disc Protrusion (Sample)",
        "content": (
            "EXAMINATION: MRI Lumbosacral Spine (Sample Positive Preset)\n\n"
            "TECHNIQUE:\n"
            "Sagittal T1W, T2W, STIR and axial T2W sequences of the lumbar spine.\n\n"
            "FINDINGS:\n"
            "At L4-L5 level, there is disc desiccation with a broad-based posterocentral disc protrusion indenting the anterior thecal sac and mildly narrowing bilateral lateral recesses.\n"
            "Remaining lumbar intervertebral discs show preserved height and hydration.\n"
            "Vertebral bodies show normal alignment and bone marrow signal. Conus medullaris terminates normally.\n\n"
            "IMPRESSION:\n"
            "L4-L5 disc desiccation with posterocentral disc protrusion causing mild lateral recess narrowing. Correlate with radicular symptoms."
        ),
    },
]


def ensure_seed_data(db: Session) -> None:
    """Seed initial workstation accounts and de-identified sample templates if database is empty."""
    admin = db.scalar(select(User).where(User.username == "admin"))
    if not admin:
        admin = User(
            id="usr_owner_admin",
            username="admin",
            full_name="Dr. Admin (Clinic Owner)",
            role="owner_admin",
            status="active",
            permissions_json='{"manage_library": true, "manage_users": true, "generate_reports": true}',
            password_hash=hash_password("Admin@1234"),
        )
        db.add(admin)

    radiologist = db.scalar(select(User).where(User.username == "radiologist"))
    if not radiologist:
        radiologist = User(
            id="usr_radiologist_01",
            username="radiologist",
            full_name="Dr. Radiologist",
            role="radiologist",
            status="active",
            permissions_json='{"manage_library": false, "manage_users": false, "generate_reports": true}',
            password_hash=hash_password("Doctor@1234"),
        )
        db.add(radiologist)

    db.flush()

    existing_normal_ids = set(db.scalars(select(NormalTemplate.id)).all())
    for item in SAMPLE_NORMAL_TEMPLATES:
        if item["id"] not in existing_normal_ids:
            enc = encrypt_sensitive(item["content"])
            tpl = NormalTemplate(
                id=item["id"],
                title=item["title"],
                modality=item["modality"],
                encrypted_content=enc,
                original_file_ref=None,
                version=1,
                is_system_sample=True,
                owner_id=admin.id,
            )
            db.add(tpl)
            db.add(
                TemplateRevision(
                    item_kind="normal",
                    item_id=item["id"],
                    version=1,
                    title=item["title"],
                    modality=item["modality"],
                    encrypted_content=enc,
                    edited_by=admin.id,
                )
            )

    existing_pos_ids = set(db.scalars(select(PositivePreset.id)).all())
    for item in SAMPLE_POSITIVE_PRESETS:
        if item["id"] not in existing_pos_ids:
            enc = encrypt_sensitive(item["content"])
            preset = PositivePreset(
                id=item["id"],
                title=item["title"],
                modality=item["modality"],
                encrypted_content=enc,
                original_file_ref=None,
                version=1,
                is_system_sample=True,
                owner_id=admin.id,
            )
            db.add(preset)
            db.add(
                TemplateRevision(
                    item_kind="positive",
                    item_id=item["id"],
                    version=1,
                    title=item["title"],
                    modality=item["modality"],
                    encrypted_content=enc,
                    edited_by=admin.id,
                )
            )

    db.commit()
