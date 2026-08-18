'use client';

import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import FormHelperText from '@mui/material/FormHelperText';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  IconArrowLeft,
  IconUpload,
  IconFileText,
  IconX,
  IconCheck,
} from '@tabler/icons-react';
import { AppButton } from '@/components/ui/AppButton';
import { SectionErrorBoundary } from '@/components/ui/SectionErrorBoundary';
import { useCreateFeedback } from '@/hooks/useFeedbacks';
import { useToast } from '@/contexts/ToastContext';
import {
  FEEDBACK_CATEGORIES,
  FEEDBACK_STATUSES,
  FEEDBACK_SOURCES,
} from '@/constants/enums';

const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false });
import 'react-quill-new/dist/quill.snow.css';

const formSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  customerName: z.string().min(2, 'Customer name is required'),
  customerEmail: z.string().email('Please enter a valid email address'),
  feedbackDate: z.string().min(1, 'Date is required'),
  source: z.string().min(1, 'Source is required'),
  category: z.string().min(1, 'Category is required'),
  status: z.string().min(1, 'Status is required'),
  content: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function NewFeedbackPage() {
  const router = useRouter();
  const { mutateAsync: createFeedback, isPending } = useCreateFeedback();
  const { success, error } = useToast();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      customerName: '',
      customerEmail: '',
      feedbackDate: new Date().toISOString().split('T')[0],
      source: 'CUSTOMER_SUPPORT',
      category: 'FEATURE_REQUEST',
      status: 'NEW',
      content: '',
    },
  });

  const contentValue = watch('content');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024) {
      setFileError('File size exceeds 1MB limit');
      return;
    }

    const name = file.name.toLowerCase();
    if (!name.endsWith('.txt') && !name.endsWith('.md')) {
      setFileError('Only .txt and .md plain text files are allowed');
      return;
    }

    setFileError(null);
    setSelectedFile(file);

    // Read content into form
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      if (text) {
        setValue('content', text);
      }
    };
    reader.readAsText(file);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setFileError(null);
  };

  const onSubmit = async (values: FormValues) => {
    if (!values.content && !selectedFile) {
      setFileError('Please enter feedback text or upload a .txt/.md file');
      return;
    }

    try {
      let payload: any;
      if (selectedFile) {
        const formData = new FormData();
        formData.append('title', values.title);
        formData.append('customerName', values.customerName);
        formData.append('customerEmail', values.customerEmail);
        formData.append('feedbackDate', values.feedbackDate);
        formData.append('source', values.source);
        formData.append('category', values.category);
        formData.append('status', values.status);
        formData.append('file', selectedFile);
        payload = formData;
      } else {
        payload = values;
      }

      const created = await createFeedback(payload);
      success('Feedback submitted successfully!');
      if (created?.id) {
        router.push(`/feedback/${created.id}`);
      } else {
        router.push('/feedback');
      }
    } catch (err: any) {
      error(err.message || 'Failed to submit feedback');
    }
  };

  return (
    <SectionErrorBoundary>
      <Box
        sx={{
          maxWidth: 800,
          mx: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
        }}
      >
        {/* Back Link & Header */}
        <Box>
          <Link
            href="/feedback"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              textDecoration: 'none',
              color: 'inherit',
              marginBottom: 12,
              fontSize: '0.85rem',
              fontWeight: 500,
            }}
          >
            <IconArrowLeft size={16} /> Back to Feedback Tracker
          </Link>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              letterSpacing: '-0.02em',
              color: 'text.primary',
            }}
          >
            Submit Customer Feedback
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Record customer requests, bugs, or reviews. Run AI analysis after
            submission to generate automated insights.
          </Typography>
        </Box>

        {/* Form Paper */}
        <Paper
          className="shadcn-card"
          elevation={0}
          component="form"
          onSubmit={handleSubmit(onSubmit)}
          sx={{
            p: { xs: 3, sm: 4 },
            display: 'flex',
            flexDirection: 'column',
            gap: 3,
          }}
        >
          {/* Title */}
          <TextField
            label="Feedback Title / Summary Header"
            placeholder="e.g. Support Okta SAML 2.0 Single Sign-On"
            fullWidth
            {...register('title')}
            error={!!errors.title}
            helperText={errors.title?.message}
          />

          {/* Customer Name & Email */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 2,
            }}
          >
            <TextField
              label="Customer Name"
              placeholder="e.g. Alex Rivera"
              fullWidth
              {...register('customerName')}
              error={!!errors.customerName}
              helperText={errors.customerName?.message}
            />

            <TextField
              label="Customer Email"
              type="email"
              placeholder="e.g. alex@acme-corp.com"
              fullWidth
              {...register('customerEmail')}
              error={!!errors.customerEmail}
              helperText={errors.customerEmail?.message}
            />
          </Box>

          {/* Date, Source, Category, Status */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(4, 1fr)',
              },
              gap: 2,
            }}
          >
            <TextField
              label="Feedback Date"
              type="date"
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
              {...register('feedbackDate')}
              error={!!errors.feedbackDate}
              helperText={errors.feedbackDate?.message}
            />

            <Controller
              name="source"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth size="medium">
                  <InputLabel id="source-label">Source Channel</InputLabel>
                  <Select
                    {...field}
                    labelId="source-label"
                    label="Source Channel"
                  >
                    {FEEDBACK_SOURCES.map((s) => (
                      <MenuItem key={s.value} value={s.value}>
                        {s.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />

            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth size="medium">
                  <InputLabel id="category-label">Category</InputLabel>
                  <Select {...field} labelId="category-label" label="Category">
                    {FEEDBACK_CATEGORIES.map((c) => (
                      <MenuItem key={c.value} value={c.value}>
                        {c.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />

            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth size="medium">
                  <InputLabel id="status-label">Initial Status</InputLabel>
                  <Select
                    {...field}
                    labelId="status-label"
                    label="Initial Status"
                  >
                    {FEEDBACK_STATUSES.map((st) => (
                      <MenuItem key={st.value} value={st.value}>
                        {st.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
          </Box>

          {/* Feedback Content / Text Editor */}
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
              Feedback Content / Conversation Notes
            </Typography>
            <Controller
              name="content"
              control={control}
              render={({ field }) => (
                <Box sx={{ '.ql-editor': { minHeight: 200 } }}>
                  <ReactQuill
                    theme="snow"
                    value={field.value || ''}
                    onChange={field.onChange}
                    placeholder="Paste raw customer feedback, interview notes, email transcripts, or bug details here..."
                  />
                </Box>
              )}
            />
            {errors.content && (
              <Typography variant="caption" color="error">
                {errors.content.message}
              </Typography>
            )}
            {fileError && !contentValue && (
              <Typography variant="caption" color="error">
                {fileError}
              </Typography>
            )}
          </Box>

          {/* File Upload Option */}
          <Box
            sx={{
              p: 2.5,
              borderRadius: 2,
              border: '1px dashed',
              borderColor: selectedFile ? 'primary.main' : 'divider',
              backgroundColor: selectedFile
                ? 'action.hover'
                : 'background.paper',
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <IconFileText size={24} />
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {selectedFile
                    ? selectedFile.name
                    : 'Or attach a .txt / .md feedback file'}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {selectedFile
                    ? `${(selectedFile.size / 1024).toFixed(1)} KB file attached`
                    : 'Plain text transcripts or markdown exports up to 1MB'}
                </Typography>
              </Box>
            </Box>

            {selectedFile ? (
              <AppButton
                variant="outlined"
                size="small"
                startIcon={<IconX size={16} />}
                onClick={handleRemoveFile}
              >
                Remove File
              </AppButton>
            ) : (
              <label htmlFor="feedback-file-input">
                <input
                  id="feedback-file-input"
                  type="file"
                  accept=".txt,.md,text/plain,text/markdown"
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
                <AppButton
                  component="span"
                  variant="outlined"
                  size="small"
                  startIcon={<IconUpload size={16} />}
                >
                  Choose File
                </AppButton>
              </label>
            )}
          </Box>

          {fileError && (
            <Alert severity="error" sx={{ borderRadius: 1.5 }}>
              {fileError}
            </Alert>
          )}

          {/* Submit Button */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 1.5,
              mt: 1,
            }}
          >
            <Link href="/feedback" style={{ textDecoration: 'none' }}>
              <AppButton variant="ghost" size="medium">
                Cancel
              </AppButton>
            </Link>

            <AppButton
              type="submit"
              variant="primary"
              size="medium"
              disabled={isPending}
              startIcon={
                isPending ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <IconCheck size={18} />
                )
              }
            >
              {isPending ? 'Submitting...' : 'Save Feedback'}
            </AppButton>
          </Box>
        </Paper>
      </Box>
    </SectionErrorBoundary>
  );
}
