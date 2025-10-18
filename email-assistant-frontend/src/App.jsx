// import React, { useState } from "react";
// import './App.css'
// import {
//   Box,
//   Button,
//   CircularProgress,
//   Container,
//   FormControl,
//   InputLabel,
//   MenuItem,
//   Select,
//   TextField,
//   Typography,
// } from "@mui/material";
// import axios from "axios";

// const App = () => {
//   const [emailContent, setEmailContent] = useState("");
//   const [tone, setTone] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [generatedReply, setGeneratedReply] = useState("");

//   const handleSubmit = async () => {
//     setLoading(true);
//     try {
//       const response = await axios.post(
//         "http://localhost:8080/api/email/generate",
//         {emailContent,
//         tone}
//       );
//       setGeneratedReply(typeof response.data === 'string' ?
//         response.data : JSON.stringify(response.data)
//       )
//     } catch (error) {}
//     finally{
//       setLoading(false )
//     }
//   };

//   return (
//     <>
//       <Container maxWidth="md" sx={{ py: 4 }}>
//         <Typography variant="h2" component="h1" gutterBottom>
//           Email Reply Generator
//         </Typography>
//         <Box sx={{ mx: 2 }}>
//           <TextField
//             fullWidth
//             multiline
//             rows={6}
//             variant="outlined"
//             label="Original Email Content"
//             value={emailContent || ""}
//             onChange={(e) => setEmailContent(e.target.value)}
//             sx={{ mb: 2 }}
//           />

//           <FormControl fullWidth sx={{ mb: 2 }}>
//             <InputLabel>Tone (Optional)</InputLabel>
//             <Select
//               labelId="demo-simple-select-label"
//               value={tone || ""}
//               label="Tone (Optional)"
//               onChange={(e) => setTone(e.target.value)}
//               sx={{ mb: 2 }}
//             >
//               <MenuItem value="">None</MenuItem>
//               <MenuItem value="professional">Professional</MenuItem>
//               <MenuItem value="casual">Casual</MenuItem>
//               <MenuItem value="formal">Formal</MenuItem>
//               <MenuItem value="friendly">Friendly</MenuItem>
//             </Select>
//           </FormControl>

//           <Button
//             variant="contained"
//             onClick={handleSubmit}
//             disabled={!emailContent || loading}
//           >
//             {loading ? <CircularProgress size={24} /> : "Generate Reply"}
//           </Button>
//         </Box>

//         <Box sx={{ mx: 2 }}>
//           <TextField
//             fullWidth
//             multiline
//             rows={6}
//             variant="outlined"
//             value={generatedReply || ""}
//             inputProps={{ readOnly: true }}
//             sx={{ mt: 2, mb: 2 }}
//           />
//           <Button
//             variant="outlined"
//             onClick={() => navigator.clipboard.writeText(generatedReply)}
//           >
//             Copy to Clipboard
//           </Button>
//         </Box>
//       </Container>
//     </>
//   );
// };

// export default App;




// App.jsx
import React, { useState } from "react";
import './App.css'
import {
  Box,
  Button,
  CircularProgress,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
  Paper,
  Stack,
  Divider,
  Tooltip,
  IconButton,
  Snackbar,
  Alert,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import RefreshIcon from "@mui/icons-material/Refresh";
import ClearIcon from "@mui/icons-material/Clear";
import axios from "axios";

const tones = [
  { value: "", label: "None", desc: "Let AI choose the best tone." },
  { value: "professional", label: "Professional", desc: "Polished, business tone." },
  { value: "casual", label: "Casual", desc: "Friendly and approachable." },
  { value: "formal", label: "Formal", desc: "Structured and polite." },
  { value: "friendly", label: "Friendly", desc: "Warm and personal." },
  { value: "persuasive", label: "Persuasive", desc: "Convincing and strong." },
];

const App = () => {
  const [emailContent, setEmailContent] = useState("");
  const [tone, setTone] = useState("");
  const [loading, setLoading] = useState(false);
  const [generatedReply, setGeneratedReply] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.post("http://localhost:8080/api/email/generate", {
        emailContent,
        tone,
      });
      setGeneratedReply(
        typeof response.data === "string" ? response.data : JSON.stringify(response.data, null, 2)
      );
    } catch (err) {
      setError("Failed to generate reply. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedReply);
  };

  const handleClear = () => {
    setGeneratedReply("");
    setEmailContent("");
    setTone("");
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h3" component="h1" fontWeight={600} gutterBottom>
        ✨ AI Email Reply Generator
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 3 }}>
        Paste an email below and generate a smart, tone-adjusted reply in seconds.
      </Typography>

      <Paper elevation={3} sx={{ p: 3, borderRadius: 2, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          📨 Input
        </Typography>

        <TextField
          fullWidth
          multiline
          rows={6}
          variant="outlined"
          label="Original Email Content"
          placeholder="Paste the original email here..."
          value={emailContent}
          onChange={(e) => setEmailContent(e.target.value)}
          sx={{ mb: 2 }}
        />

        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel>Tone (Optional)</InputLabel>
          <Select
            label="Tone (Optional)"
            value={tone}
            onChange={(e) => setTone(e.target.value)}
          >
            {tones.map((t) => (
              <MenuItem key={t.value} value={t.value}>
                <Box>
                  <Typography variant="body1">{t.label}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {t.desc}
                  </Typography>
                </Box>
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Stack direction="row" spacing={2}>
          <Button
            variant="contained"
            size="large"
            onClick={handleSubmit}
            disabled={!emailContent || loading}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : "Generate Reply"}
          </Button>
          <Button variant="outlined" onClick={handleClear}>
            <ClearIcon sx={{ mr: 1 }} /> Clear
          </Button>
        </Stack>
      </Paper>

      <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
          <Typography variant="h6">💬 Generated Reply</Typography>
          <Box>
            <Tooltip title="Copy to clipboard">
              <IconButton onClick={handleCopy} disabled={!generatedReply}>
                <ContentCopyIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Regenerate">
              <IconButton onClick={handleSubmit} disabled={!emailContent || loading}>
                <RefreshIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Stack>

        <Divider sx={{ mb: 2 }} />

        <TextField
          fullWidth
          multiline
          rows={8}
          variant="outlined"
          value={generatedReply}
          inputProps={{ readOnly: true }}
          placeholder="Your generated reply will appear here..."
        />
      </Paper>

      <Snackbar
        open={!!error}
        autoHideDuration={4000}
        onClose={() => setError("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="error" sx={{ width: "100%" }}>
          {error}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default App;
