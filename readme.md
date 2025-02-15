# Equity Data Visualizer

A modern, interactive dashboard for visualizing financial sector performance and investment flows for July 2025. Built with React, Vite, Tailwind CSS, and Recharts.

![License](https://img.shields.io/badge/license-MIT-blue.svg) 
![React](https://img.shields.io/badge/react-18-blue) 
![Vite](https://img.shields.io/badge/vite-4-purple)

---

## ✨ Features

- **Responsive Dashboard:** Clean, mobile-friendly UI with smooth transitions and gradients.
- **Sector Analysis:** Pie charts and rankings for top-performing sectors.
- **Investment Flow:** Stacked bar and line charts for investment trends.
- **Key Metrics:** Quick stats for total assets, equity, net investment, and active sectors.
- **Export Data:** One-click export for further analysis.
- **Custom Styling:** Beautiful gradients, shadows, and focus states using Tailwind CSS.

---

## 🚀 Getting Started

### 1. Clone the Repository

```sh
git clone https://github.com/yourusername/equity-data-visualizer.git
cd equity-data-visualizer
```

### 2. Install Dependencies

```sh
npm install
```

### 3. Start the Development Server

```sh
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🛠️ Tech Stack

- **React 18**
- **Vite**
- **TypeScript**
- **Tailwind CSS**
- **Recharts**
- **Lucide Icons**

---

## 🧑‍💻 Contributing
1. Fork the repo
2. Create your feature branch (`git checkout -b feature/your-feature`)
3. Commit changes (`git commit -m "Add your feature"`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## 📊 Data

- Data is loaded from `equity_data.json` in the project root.
- Sectors, assets under custody (AUC), and investment flows are visualized.

---

## 🖌️ Customization

- **Styling:** All styles are managed via Tailwind CSS in `src/index.css`.
- **Config:** Tailwind and PostCSS configs are in the project root.
- **Charts:** Easily extend or modify chart types in `src/App.tsx`.

---

## 📁 Project Structure

```
├── src/
│   ├── App.tsx         # Main dashboard component
│   ├── main.tsx        # Entry point
│   ├── index.css       # Tailwind and custom styles
│   └── equity_data.json# Data source
├── index.html
├── package.json
├── tailwind.config.js
├── postcss.config.js
```

---

## 🧑‍💻 Contributing

Pull requests and suggestions are welcome!  
Please open an issue for bugs or feature requests.

---

## 📄 License

MIT

---

## 💡 Screenshots

### Dashboard View
![Overview](./images/overview.png)
![Investment Flow](./images/investmentflow.png)
![Sector Analysis](./images/sectoranalysis.png)


---

## 🙏 Acknowledgements

- [Tailwind CSS](https://tailwindcss.com/)
- [Recharts](https://recharts.org/)
- [Lucide Icons](https://lucide.dev/)