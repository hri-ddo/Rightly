import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { SafetyLayout } from '../layouts/SafetyLayout'
import { CreateAccountView } from '../views/CreateAccountView'
import { CallView } from '../views/CallView'
import { ChatView } from '../views/ChatView'
import { DashboardView } from '../views/DashboardView'
import { DirectoryView } from '../views/DirectoryView'
import { EmergencyView } from '../views/EmergencyView'
import { HomeView } from '../views/HomeView'
import { OtpVerificationView } from '../views/OtpVerificationView'
import { AssistantView } from '../views/AssistantView'
import { CommunityView } from '../views/CommunityView'
import { EvidenceVaultView } from '../views/EvidenceVaultView'
import { SosView } from '../views/SosView'
import { ProfileEditView } from '../views/ProfileEditView'
import { VerifyView } from '../views/VerifyView'

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<SafetyLayout />}>
          <Route index element={<HomeView />} />
          <Route path="register" element={<CreateAccountView />} />
          <Route path="login" element={<OtpVerificationView />} />
          <Route path="otp" element={<OtpVerificationView />} />
          <Route path="verify" element={<VerifyView />} />
          <Route path="directory" element={<DirectoryView />} />
          <Route path="dashboard" element={<DashboardView />} />
          <Route path="profile/edit" element={<ProfileEditView />} />
          <Route path="emergency" element={<EmergencyView />} />
          <Route path="assistant" element={<AssistantView />} />
          <Route path="community" element={<CommunityView />} />
          <Route path="sos" element={<SosView />} />
          <Route path="vault" element={<EvidenceVaultView />} />
          <Route path="threads" element={<ChatView />} />
          <Route path="threads/:id" element={<ChatView />} />
          <Route path="call/:meetingId" element={<CallView />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}