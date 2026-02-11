# Upload Developer Data to Firestore

This script automatically uploads your developer information (experience, education, skills, languages) to Firestore.

## Prerequisites

1. **Node.js installed** - Download from https://nodejs.org/
2. **Firebase Admin SDK** - Will be installed via npm
3. **Firebase Service Account Key** - Download from Firebase Console

## Steps to Run

### Step 1: Install Dependencies
```bash
# Navigate to the project directory
cd "d:\Research Project\Portfolio Maker\sheikhs-dev-hub-main"

# Install firebase-admin
npm install firebase-admin
```

### Step 2: Get Your Firebase Service Account Key

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project: **my-portfolio-aa87d**
3. Click ⚙️ **Settings** (gear icon) → **Project Settings**
4. Go to **Service Accounts** tab
5. Click **Generate New Private Key**
6. Save the JSON file as `firebase-key.json` in your project root

### Step 3: Run the Upload Script

```bash
node upload-developer-data.js
```

You should see output like:
```
🔍 Finding Developer profile...
✅ Found profile: [userId]

📝 Uploading experience...
  ✅ Added: Research Assistant at NSTU VTS
  ✅ Added: Lead Developer at Banbeis Funded Project
  ✅ Added: Software Developer at NSTU
  ✅ Added: Developer at Educational Institution

🎓 Uploading education...
  ✅ Added: Bachelor of Science from Noakhali Science and Technology University

💻 Uploading skills...
  ✅ Added: Programming Languages
  ✅ Added: IoT & Hardware
  ✅ Added: Databases & Backend
  ✅ Added: Mobile Development
  ✅ Added: Design & Tools

🌐 Uploading languages...
  ✅ Added: English
  ✅ Added: Bangla
  ✅ Added: Hindi

✨ All data uploaded successfully!
```

### Step 4: Verify in Firebase Console

1. Go to Firestore Database
2. Find your **profiles** → **Developer** profile
3. Check the sub-collections:
   - **experience** (4 documents)
   - **education** (1 document)
   - **skill_groups** (5 documents)
   - **languages** (3 documents)

### Step 5: Check Your Homepage

1. Hard refresh your site (Ctrl+Shift+R)
2. Your homepage should now display:
   - Your experience
   - Education
   - Skills
   - Languages

## Troubleshooting

**Error: "Developer profile not found"**
- Make sure you have a profile with username "Developer" in Firestore
- Check that `username_lower` field is set to "developer" (lowercase)

**Error: "firebase-key.json not found"**
- Download your service account key from Firebase Console and save it in the project root

**Still have issues?**
- Check the Firebase Console to see if data was partially uploaded
- Delete any incomplete data and try again

## Notes

- All dates are in ISO format: `YYYY-MM-DD`
- `end_date` can be `null` for current roles
- `sort_order` determines the display order on your homepage
- You can manually edit the data in Firebase Console anytime
