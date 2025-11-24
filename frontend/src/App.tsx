import { useEffect, useState } from "react";
import {
  Box,
  Container,
  Paper,
  Typography,
  CircularProgress,
  Stack,
  Chip,
} from "@mui/material";
import Chat from "./components/Chat";

type QA = { q: string; a: string };

export default function App() {
  const [kb, setKb] = useState<QA[]>([]);
  const [loadingKb, setLoadingKb] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/kb");
        const data = (await res.json()) as QA[];
        setKb(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingKb(false);
      }
    };
    load();
  }, []);

  return (
    <Container maxWidth="sm" sx={{ py: 3 }}>
      <Paper elevation={3} sx={{ p: 2 }}>
        <Typography variant="h5" gutterBottom>
          Assistant
        </Typography>

        {loadingKb ? (
          <Box display="flex" justifyContent="center" my={2}>
            <CircularProgress />
          </Box>
        ) : (
          <Box mb={2}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Knowledge base loaded ({kb.length} Q&A).
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              {kb.slice(0, 6).map((x, i) => (
                <Chip key={i} size="small" label={x.q} />
              ))}
            </Stack>
          </Box>
        )}

        <Chat kb={kb} />
      </Paper>
    </Container>
  );
}
