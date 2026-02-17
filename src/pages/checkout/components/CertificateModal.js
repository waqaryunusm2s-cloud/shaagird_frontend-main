import React from "react";
import Modal from "react-modal";
import { TextField, Button } from "@mui/material";
import { useFormik } from "formik";
import * as yup from "yup";

const CertificateModal = ({
  setIsOpen,
  modalIsOpen,
  onCertificate,
  onSkipCertificate,
}) => {
  const validationSchema = yup.object({
    name: yup.string("Enter name").required("Name is required"),
    email: yup.string("Enter email").email().required("Email is required"),
    pan_number: yup.string().required("PAN Number is required"),
    aadhaar_number: yup.string().required("Addhaar Number is required"),
    address: yup.string().required("Address is required"),
  });

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      address: "",
      pan_number: "",
      aadhaar_number: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      onCertificate(values);
    },
  });

  return (
    <div>
      <Modal
        isOpen={modalIsOpen}
        onAfterOpen={() => {}}
        onRequestClose={() => setIsOpen(false)}
        className={"modal-certificate"}
        contentLabel="Example Modal"
      >
        <h6>Create 80G Certificate</h6>
        <form onSubmit={formik.handleSubmit}>
          <div className="row">
            <div className="col-md-6">
              <TextField
                fullWidth
                id="name"
                name="name"
                label="Enter Donor Name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                margin="dense"
                size="small"
                error={formik.touched.name && Boolean(formik.errors.name)}
                helperText={formik.touched.name && formik.errors.name}
              />
            </div>
            <div className="col-md-6">
              <TextField
                fullWidth
                name="email"
                label="Enter Doner Email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                margin="dense"
                size="small"
                error={formik.touched.email && Boolean(formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
              />
            </div>
          </div>

          <TextField
            fullWidth
            id="address"
            name="address"
            label="Address"
            value={formik.values.address}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            margin="dense"
            size="small"
            multiline
            rows={2}
            error={formik.touched.address && Boolean(formik.errors.address)}
            helperText={formik.touched.address && formik.errors.address}
          />
          <div className="row">
            <div className="col-md-6">
              <TextField
                fullWidth
                id="pan_number"
                name="pan_number"
                label="PAN Number"
                value={formik.values.pan_number}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                margin="dense"
                size="small"
                error={
                  formik.touched.pan_number && Boolean(formik.errors.pan_number)
                }
                helperText={
                  formik.touched.pan_number && formik.errors.pan_number
                }
              />
            </div>
            <div className="col-md-6">
              <TextField
                fullWidth
                id="aadhaar_number"
                name="aadhaar_number"
                label="Aadhaar Number"
                value={formik.values.aadhaar_number}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                margin="dense"
                size="small"
                error={
                  formik.touched.aadhaar_number &&
                  Boolean(formik.errors.aadhaar_number)
                }
                helperText={
                  formik.touched.aadhaar_number && formik.errors.aadhaar_number
                }
              />
            </div>
          </div>
          <div className="text-end">
            <Button
              color="primary"
              sx={{ mr: 1, mt: 1 }}
              variant="contained"
              type="submit"
            >
              Payment With Certificate
            </Button>
            <Button
              onClick={() => onSkipCertificate()}
              sx={{ mt: 1 }}
              variant="outlined"
            >
              Payment Without Certificate
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CertificateModal;
