import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { StudioProvider } from "./context/StudioContext";
import { CreateReportPage } from "./pages/CreateReportPage";
import { FinalReportPage } from "./pages/FinalReportPage";
import { HomePage } from "./pages/HomePage";
import { LibraryBrowsePage } from "./pages/LibraryBrowsePage";
import { ManageLibraryPage } from "./pages/ManageLibraryPage";
import { ModalityPage } from "./pages/ModalityPage";
import { SettingsStoragePage } from "./pages/SettingsStoragePage";
import { UploadLibraryPage } from "./pages/UploadLibraryPage";

export const App: React.FC = () => {
  return (
    <StudioProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />

          {/* Common Filterable Template & Preset Screens */}
          <Route path="/normal-templates" element={<LibraryBrowsePage kind="normal" />} />
          <Route path="/positive-presets" element={<LibraryBrowsePage kind="positive" />} />

          {/* Library & System Routes */}
          <Route path="/library/upload" element={<UploadLibraryPage />} />
          <Route path="/library/manage" element={<ManageLibraryPage />} />
          <Route path="/settings" element={<SettingsStoragePage />} />

          {/* Modality Nested Workflows (PRD Section 17) */}
          <Route path="/:modality/normal" element={<ModalityPage initialModal="normal" />} />
          <Route path="/:modality/presets" element={<ModalityPage initialModal="positive" />} />
          <Route path="/:modality/create" element={<CreateReportPage />} />
          <Route path="/:modality/report" element={<FinalReportPage />} />

          {/* Four Modality Pages (/x-ray, /usg-doppler, /ct-scan, /mri) */}
          <Route path="/:modality" element={<ModalityPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StudioProvider>
  );
};

export default App;
