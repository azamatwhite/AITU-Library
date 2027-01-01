// O6. Compatibility entry point for the original withdrawal command.
(() => {
  const previous = process.env.ACTION;
  try {
    process.env.ACTION = "withdraw";
    load("queries/midterm/q06_reservation.js");
  } finally {
    if (previous === undefined) delete process.env.ACTION;
    else process.env.ACTION = previous;
  }
})();
