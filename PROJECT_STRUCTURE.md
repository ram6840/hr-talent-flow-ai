# HR Talent Flow AI - Project Structure

This document outlines the folder structure and component organization for the HR Talent Flow AI application.

## 📁 Folder Structure

```
hrtalentflowai/
├── app/                          # Next.js App Router pages
│   ├── (auth)/                   # Authentication routes group
│   │   ├── login/
│   │   │   └── page.js          # Login page
│   │   ├── forgot-password/
│   │   │   └── page.js          # Forgot password page
│   │   └── reset-password/
│   │       └── page.js          # Password reset page
│   ├── (dashboard)/              # Dashboard routes group
│   │   └── dashboard/
│   │       └── page.js          # Main dashboard page
│   ├── (jd-resume)/              # JD and Resume management routes
│   │   ├── upload-jd/
│   │   │   └── page.js          # Upload JD page
│   │   ├── upload-resume/
│   │   │   └── page.js          # Upload resumes page
│   │   └── select-jd-resumes/
│   │       └── page.js          # Select JD and resumes page
│   ├── (matching)/               # Matching routes group
│   │   ├── matching/
│   │   │   └── page.js          # Matching process page
│   │   └── results/
│   │       └── page.js          # Results display page
│   ├── layout.js                 # Root layout
│   ├── page.js                   # Home page (redirects to login)
│   └── globals.css               # Global styles
│
├── components/                    # React components
│   ├── ui/                       # Reusable UI components
│   │   ├── Button.jsx           # Button component with variants
│   │   ├── Input.jsx            # Input field component
│   │   ├── Card.jsx             # Card container component
│   │   ├── FileUpload.jsx       # File upload with drag & drop
│   │   ├── LoadingSpinner.jsx   # Loading spinner component
│   │   └── Alert.jsx            # Alert/notification component
│   │
│   ├── auth/                     # Authentication components
│   │   ├── LoginForm.jsx        # Login form component
│   │   ├── ForgotPasswordForm.jsx # Forgot password form
│   │   └── ResetPasswordForm.jsx  # Password reset form
│   │
│   ├── jd-resume/                # JD and Resume management
│   │   ├── UploadJD.jsx         # Upload JD component
│   │   ├── UploadResume.jsx     # Upload resumes component
│   │   └── SelectJDResumes.jsx  # Select JD and resumes component
│   │
│   ├── matching/                 # Matching components
│   │   ├── MatchingProcess.jsx  # Matching process display
│   │   └── ResultsDisplay.jsx   # Results display component
│   │
│   └── dashboard/                # Dashboard components
│       └── Dashboard.jsx        # Main dashboard component
│
├── public/                       # Static assets
├── jsconfig.json                 # JavaScript/TypeScript config
└── package.json                  # Dependencies
```

## 🎨 Component Overview

### UI Components (`components/ui/`)

**Button.jsx**
- Variants: primary, secondary, success, danger, outline
- Supports loading states and disabled states

**Input.jsx**
- Form input with label, error handling, and validation
- Supports different input types

**Card.jsx**
- Container component with optional title and subtitle
- Consistent styling across the app

**FileUpload.jsx**
- Drag & drop file upload
- Multiple file support
- File size validation
- Accept file type filtering

**LoadingSpinner.jsx**
- Loading indicator with different sizes (sm, md, lg)

**Alert.jsx**
- Alert messages with types: success, error, warning, info
- Dismissible alerts

### Authentication Components (`components/auth/`)

**LoginForm.jsx**
- Email and password login
- Remember me functionality
- Link to forgot password
- Error handling

**ForgotPasswordForm.jsx**
- Email input for password reset
- Success state with confirmation message
- Redirects to login after success

**ResetPasswordForm.jsx**
- Token validation
- New password and confirm password fields
- Password strength validation
- Handles invalid/expired tokens

### JD & Resume Management (`components/jd-resume/`)

**UploadJD.jsx**
- Single file upload for job descriptions
- Supports PDF, DOC, DOCX, TXT
- File preview and removal
- Success/error handling

**UploadResume.jsx**
- Multiple file upload for resumes
- File list display with remove functionality
- Batch upload support

**SelectJDResumes.jsx**
- List of available JDs
- Multi-select for resumes
- Selection validation
- Submit for matching

### Matching Components (`components/matching/`)

**MatchingProcess.jsx**
- Step-by-step process visualization
- Shows AI analysis progress
- Embedding generation status
- Similarity calculation progress

**ResultsDisplay.jsx**
- Displays top 5 or top 10 matches
- Match score with color coding
- Resume highlights and summaries
- View details functionality

### Dashboard Component (`components/dashboard/`)

**Dashboard.jsx**
- Statistics cards (JDs, Resumes, Matches)
- Quick action buttons
- Navigation to different sections
- Logout functionality

## 🛣️ Route Structure

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | Redirect | Redirects to `/login` |
| `/login` | LoginForm | User login page |
| `/forgot-password` | ForgotPasswordForm | Request password reset |
| `/reset-password` | ResetPasswordForm | Reset password with token |
| `/dashboard` | Dashboard | Main dashboard |
| `/upload-jd` | UploadJD | Upload job description |
| `/upload-resume` | UploadResume | Upload resumes |
| `/select-jd-resumes` | SelectJDResumes | Select JD and resumes |
| `/matching` | MatchingProcess | AI matching process |
| `/results` | ResultsDisplay | View matching results |

## 🔄 User Flow

1. **Authentication Flow**
   - Login → Dashboard
   - Forgot Password → Reset Link Sent → Reset Password → Login

2. **JD & Resume Management Flow**
   - Upload JD → Upload Resumes → Select JD and Resumes

3. **Matching Flow**
   - Select JD and Resumes → Submit for Matching → Matching Process → Results Display

## 🎯 Features

- ✅ Responsive design with Tailwind CSS
- ✅ Form validation and error handling
- ✅ Loading states and user feedback
- ✅ File upload with drag & drop
- ✅ Multi-step process visualization
- ✅ Results display with scoring
- ✅ Modern UI with consistent styling

## 📝 Next Steps

To complete the implementation, you'll need to:

1. **Backend API Integration**
   - Replace TODO comments with actual API calls
   - Implement authentication endpoints
   - Create file upload endpoints
   - Build matching algorithm endpoints

2. **State Management**
   - Consider adding state management (Context API, Zustand, or Redux)
   - Implement authentication state persistence
   - Add caching for API responses

3. **Additional Features**
   - Add user registration
   - Implement file preview
   - Add export functionality for results
   - Create admin dashboard

4. **Testing**
   - Add unit tests for components
   - Integration tests for flows
   - E2E tests for critical paths

## 🚀 Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000)

## 📦 Dependencies

- Next.js 16.0.6
- React 19.2.0
- Tailwind CSS 4
- ESLint

