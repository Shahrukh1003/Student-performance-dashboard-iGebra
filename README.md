# Cognitive Skills & Student Performance Dashboard

## Overview
A Next.js dashboard visualizing synthetic student data and cognitive skills, with an analysis notebook and simple ML model.

- Next.js + Tailwind UI with charts (Recharts) and a searchable table
- Jupyter Notebook for EDA, correlations, linear regression, and k-means personas
- Optional static `students.json` consumed by the app; otherwise synthetic data is generated

## Quickstart

```bash
# From the dashboard directory
npm install
npm run dev
```

Open http://localhost:3000

## Data
- Notebook generates `students.csv` and `students.json` in the repo root by default.
- To load static data in the app, copy `students.json` to `public/students.json`:

```bash
cp ../students.json public/students.json
```

If `public/students.json` is absent, the app generates a deterministic synthetic dataset.

## Notebook
Open `analysis.ipynb` and run all cells. It includes:
- Synthetic data generation aligned with app
- Pearson correlations matrix
- Linear Regression to predict `assessment_score`
- KMeans clustering into 3 personas with centroids
- Exports `students.csv` and `students.json`

## Tech
- Next.js 14, App Router, TypeScript, Tailwind CSS
- Recharts for bar/scatter/radar charts
- React table (planned) for sorting/filtering (basic table included)
- scikit-learn in the notebook

## Deploy (Vercel)
1. Initialize git and push to GitHub.
2. Import the repo in Vercel and deploy.

```bash
# from the repo root
git init
git add .
git commit -m "Initial dashboard + analysis"
# create a new repo on GitHub, then:
git branch -M main
git remote add origin https://github.com/<your-username>/cognitive-dashboard.git
git push -u origin main
```

Then visit Vercel, "New Project", import your repo, and deploy. Ensure `public/students.json` exists if you want to use static data.
