// dashboard.js

const reportForm = document.getElementById("reportForm");
const downloadBtn = document.getElementById("downloadReport"); // ensure button id matches

// Submit new waste report
reportForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const location = reportForm.location.value.trim();
  const wasteType = reportForm.wasteType.value.trim();
  const description = reportForm.description.value.trim();

  try {
    await db.collection("reports").add({
      location,
      wasteType,
      description,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });

    alert("✅ Report submitted successfully!");
    reportForm.reset();

    // No on-page display, so do NOT call any display function
  } catch (error) {
    console.error("Error submitting report:", error);
    alert("❌ Failed to submit report.");
  }
});

// Download all reports as PDF
downloadBtn.addEventListener("click", async () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  const snapshot = await db.collection("reports").orderBy("createdAt", "desc").get();

  if (snapshot.empty) {
    alert("No reports available.");
    return;
  }

  doc.setFontSize(18);
  doc.text("EcoPulse Goa - Waste Reports", 14, 15);

  const now = new Date();
  doc.setFontSize(10);
  doc.text(`Generated on: ${now.toLocaleString()}`, 14, 22);

  const headers = [["Location", "Waste Type", "Description", "Date"]];

  const rows = snapshot.docs.map((doc) => {
    const data = doc.data();
    const date = data.createdAt
      ? new Date(data.createdAt.seconds * 1000).toLocaleString()
      : "Unknown";
    return [data.location, data.wasteType, data.description, date];
  });

  doc.autoTable({
    head: headers,
    body: rows,
    startY: 30,
    margin: { left: 14, right: 14 },
    styles: { fontSize: 11, cellPadding: 4, font: "helvetica" },
    headStyles: { fillColor: [41, 128, 185], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [240, 240, 240] },
    columnStyles: {
      2: { cellWidth: 90 },
      3: { cellWidth: 30 },
    },
    didDrawPage: (data) => {
      const pageCount = doc.internal.getNumberOfPages();
      doc.setFontSize(10);
      doc.text(`Page ${data.pageNumber} of ${pageCount}`, data.settings.margin.left, doc.internal.pageSize.height - 10);
    },
  });

  const timestamp = now.toISOString().replace(/[:.]/g, "-");
  doc.save(`EcoPulse_Reports_${timestamp}.pdf`);
});
