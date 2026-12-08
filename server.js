const express = require("express");
const path = require("path");
const ratesData = require("./rates.json");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(__dirname));

// Ендпоінт списку курсів та обчислення за query-параметрами
app.get("/api/rates", (req, res) => {
  const { from, to, amount } = req.query;

  if (!from && !to) {
    return res.json(ratesData);
  }

  const fromCode = String(from || "").toUpperCase();
  const toCode = String(to || "").toUpperCase();
  const numericAmount = amount !== undefined ? Number(amount) : 1;

  // Перевірка наявності обох валют у довіднику
  if (!ratesData.rates[fromCode] || !ratesData.rates[toCode]) {
    return res.status(404).json({
      error: "Валюту не знайдено у локальному довіднику курсів",
      availableCurrencies: Object.keys(ratesData.rates),
    });
  }

  if (Number.isNaN(numericAmount) || numericAmount < 0) {
    return res.status(400).json({
      error: "Параметр amount має бути невід'ємним числом",
    });
  }

  // Крос-курс через валюту USD
  const rate = ratesData.rates[toCode] / ratesData.rates[fromCode];
  const converted = Number((numericAmount * rate).toFixed(2));

  return res.json({
    from: fromCode,
    to: toCode,
    amount: numericAmount,
    rate: Number(rate.toFixed(6)),
    result: converted,
    date: ratesData.date,
  });
});

// Обробка неіснуючих API-маршрутів
app.use("/api", (req, res) => {
  res.status(404).json({ error: "API-ендпоінт не знайдено" });
});

app.listen(PORT, () => {
  console.log(`Сервер запущено: http://localhost:${PORT}`);
});
