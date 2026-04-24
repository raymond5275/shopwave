export async function sendTelegram(chatId: string, message: string) {
  try {
    const token = process.env.TELEGRAM_BOT_TOKEN!;
    const url = `https://api.telegram.org/bot${token}/sendMessage`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: "Markdown",
      }),
    });

    const data = await res.json();
    if (!data.ok) {
      console.error("Telegram send error:", data.description);
    } else {
      console.log("Telegram sent to:", chatId);
    }
  } catch (error) {
    console.error("Telegram error:", error);
  }
}