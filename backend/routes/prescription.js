const express = require('express');
const router = express.Router();
const Prescription = require('../models/Prescription');
const { verifyToken } = require('../middleware/auth');
const PDFDocument = require('pdfkit');

// Apply token validation
router.get('/:id/pdf', verifyToken, async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patientId', 'name dob gender bloodGroup weight height address phone')
      .populate('doctorId', 'name qualification specialization registrationNumber department branch consultationFee');

    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    // Authorization check: Must be the patient, the doctor, or an admin
    if (
      req.user.role === 'patient' && req.user.id !== prescription.patientId._id.toString() ||
      req.user.role === 'doctor' && req.user.id !== prescription.doctorId._id.toString()
    ) {
      return res.status(403).json({ message: 'Forbidden: You do not have permission to view this prescription' });
    }

    // Set response headers to trigger PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Prescription-${prescription._id}.pdf`);

    // Create a PDF Document
    const doc = new PDFDocument({ size: 'A4', margin: 50 });

    // Stream PDF directly to client response
    doc.pipe(res);

    // Color Palette
    const primaryColor = '#7b66ff'; // Lavender periwinkle
    const textColor = '#333333';
    const lightGrey = '#f0efff';

    // Header / Branding
    doc.fillColor(primaryColor).fontSize(24).font('Helvetica-Bold').text('MEDILAVENDER CLINICS', 50, 50);
    doc.fontSize(10).fillColor('#777777').text('Premium Healthcare and Specialized Diagnostics', 50, 78);
    
    // Hospital Branch Details
    doc.text(`Branch: ${prescription.doctorId.branch || 'Main Center'}`, 350, 50, { align: 'right' });
    doc.text('Email: info@medilavender.com', 350, 65, { align: 'right' });
    doc.text('Phone: +1 (555) 019-2834', 350, 80, { align: 'right' });

    // Draw Line
    doc.strokeColor(primaryColor).lineWidth(2).moveTo(50, 100).lineTo(545, 100).stroke();

    // Doctor details (Left side)
    doc.fillColor(textColor).fontSize(12).font('Helvetica-Bold').text(`Dr. ${prescription.doctorId.name}`, 50, 120);
    doc.fontSize(10).font('Helvetica').text(`${prescription.doctorId.qualification} - ${prescription.doctorId.specialization}`, 50, 135);
    doc.text(`Department: ${prescription.doctorId.department}`, 50, 150);
    doc.text(`Reg Number: ${prescription.doctorId.registrationNumber}`, 50, 165);

    // Patient details (Right side)
    doc.fontSize(12).font('Helvetica-Bold').text('Patient Details', 320, 120);
    doc.fontSize(10).font('Helvetica').text(`Name: ${prescription.patientId.name}`, 320, 135);
    
    // Calculate Age
    const dob = new Date(prescription.patientId.dob);
    const age = new Date().getFullYear() - dob.getFullYear();
    doc.text(`Age / Gender: ${age} Yrs / ${prescription.patientId.gender}`, 320, 150);
    doc.text(`Blood Group: ${prescription.patientId.bloodGroup}`, 320, 165);
    doc.text(`Weight / Height: ${prescription.patientId.weight} kg / ${prescription.patientId.height} cm`, 320, 180);

    // Draw Line
    doc.strokeColor('#e4e1ff').lineWidth(1).moveTo(50, 205).lineTo(545, 205).stroke();

    // Diagnosis section
    doc.fillColor(textColor).fontSize(12).font('Helvetica-Bold').text('DIAGNOSIS', 50, 220);
    doc.fontSize(10).font('Helvetica').text(prescription.diagnosis, 50, 238, { width: 495 });

    // Draw Line
    doc.strokeColor('#e4e1ff').lineWidth(1).moveTo(50, 275).lineTo(545, 275).stroke();

    // Rx Symbol & Medicines Section
    doc.fillColor(primaryColor).fontSize(18).font('Helvetica-Bold').text('Rx', 50, 290);
    
    let y = 315;
    
    // Table Header
    doc.rect(50, y, 495, 20).fill(lightGrey);
    doc.fillColor(textColor).fontSize(9).font('Helvetica-Bold');
    doc.text('Medicine Name', 55, y + 6, { width: 150 });
    doc.text('Dosage', 210, y + 6, { width: 80 });
    doc.text('Frequency', 295, y + 6, { width: 80 });
    doc.text('Duration', 380, y + 6, { width: 70 });
    doc.text('Instructions', 455, y + 6, { width: 85 });
    
    y += 25;

    // Table Body
    doc.font('Helvetica').fontSize(9);
    prescription.medicines.forEach((med) => {
      // Draw bottom line for row
      doc.text(med.name, 55, y, { width: 150 });
      doc.text(med.dosage, 210, y, { width: 80 });
      doc.text(med.frequency, 295, y, { width: 80 });
      doc.text(med.duration, 380, y, { width: 70 });
      doc.text(med.instructions, 455, y, { width: 85 });
      
      doc.strokeColor('#f1f1f1').lineWidth(0.5).moveTo(50, y + 15).lineTo(545, y + 15).stroke();
      y += 22;
    });

    y += 10;

    // Lab Tests Section (if any)
    if (prescription.labTests && prescription.labTests.length > 0) {
      doc.fillColor(textColor).fontSize(12).font('Helvetica-Bold').text('ORDERED LAB TESTS', 50, y);
      y += 18;
      doc.font('Helvetica').fontSize(10);
      prescription.labTests.forEach((test) => {
        doc.text(`- ${test}`, 60, y);
        y += 15;
      });
      y += 10;
    }

    // Signature Footer (Draw at bottom of page)
    const pageHeight = doc.page.height;
    const footerY = pageHeight - 120;

    doc.strokeColor('#cccccc').lineWidth(0.5).moveTo(350, footerY).lineTo(500, footerY).stroke();
    doc.fillColor(textColor).fontSize(9).font('Helvetica-Bold').text(`Dr. ${prescription.doctorId.name}`, 350, footerY + 5, { align: 'center', width: 150 });
    doc.font('Helvetica').fontSize(8).text('Authorized Signature / Stamp', 350, footerY + 18, { align: 'center', width: 150 });

    doc.fontSize(8).fillColor('#999999').text('This prescription is digitally generated. In case of emergency, please visit the hospital branch directly.', 50, pageHeight - 50, { align: 'center', width: 495 });

    // End / Finalize the PDF document
    doc.end();
  } catch (error) {
    if (!res.headersSent) {
      res.status(500).json({ message: 'Error generating prescription PDF', error: error.message });
    }
  }
});

module.exports = router;
