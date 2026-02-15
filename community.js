// community.js

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("challengeForm");
  const confirmationMsg = document.getElementById("confirmationMsg");
  const downloadBtn = document.getElementById("downloadBtn");

  const signupsCollection = db.collection("challengeSignups");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = form.name.value.trim();
    const email = form.email.value.trim();

    if (!name || !email) {
      confirmationMsg.textContent = "⚠️ Please fill all fields.";
      return;
    }

    try {
      await signupsCollection.add({
        name,
        email,
        joinedAt: firebase.firestore.FieldValue.serverTimestamp(),
      });

      confirmationMsg.textContent = "✅ Thank you for joining!";
      form.reset();
      
      // No participant display on page
    } catch (error) {
      console.error("Error saving signup:", error);
      confirmationMsg.textContent = "❌ Failed to save your data.";
    }
  });

  downloadBtn.addEventListener("click", async () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const snapshot = await signupsCollection.orderBy("joinedAt", "desc").get();

    if (snapshot.empty) {
      alert("No participants found.");
      return;
    }

    doc.setFontSize(18);
    doc.text("EcoPulse Goa - Challenge Participants", 14, 15);

    const now = new Date();
    doc.setFontSize(10);
    doc.text(`Generated on: ${now.toLocaleString()}`, 14, 22);

    const headers = [["Name", "Email", "Joined At"]];

    const rows = snapshot.docs.map((doc) => {
      const data = doc.data();
      const date = data.joinedAt
        ? new Date(data.joinedAt.seconds * 1000).toLocaleString()
        : "Unknown";
      return [data.name, data.email, date];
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
        2: { cellWidth: 40 },
      },
      didDrawPage: (data) => {
        const pageCount = doc.internal.getNumberOfPages();
        doc.setFontSize(10);
        doc.text(`Page ${data.pageNumber} of ${pageCount}`, data.settings.margin.left, doc.internal.pageSize.height - 10);
      },
    });

    const timestamp = now.toISOString().replace(/[:.]/g, "-");
    doc.save(`EcoPulse_Participants_${timestamp}.pdf`);
  });
});
