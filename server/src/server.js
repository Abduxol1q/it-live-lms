import app from "./routes/app.js";
import chalk from "chalk";

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(chalk.green("Server is running on port ") + chalk.blue(PORT));
});