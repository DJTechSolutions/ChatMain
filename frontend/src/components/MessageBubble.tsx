import { Box, Typography } from "@mui/material";

export default function MessageBubble({
  role,
  content,
}: {
  role: "user" | "assistant";
  content: string;
}) {
  const isUser = role === "user";
  return (
    <Box
      sx={{
        alignSelf: isUser ? "flex-end" : "flex-start",
        bgcolor: isUser ? "primary.main" : "grey.200",
        color: isUser ? "primary.contrastText" : "text.primary",
        px: 1.5,
        py: 1,
        borderRadius: 2,
        maxWidth: "80%",
      }}
    >
      <Typography variant="body2">{content}</Typography>
    </Box>
  );
}
