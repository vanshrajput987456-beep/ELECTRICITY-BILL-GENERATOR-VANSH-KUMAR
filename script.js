
const billForm = document.getElementById("billForm");
const billSection = document.getElementById("billSection");

// Electricity rates (sample college project rates)
const rates = {
    slab1: 3,
    slab2: 5,
    slab3: 7,
    slab4: 8
};

// Format amount in Indian Rupees
function formatRupees(amount) {
    return "₹" + amount.toFixed(2);
}

// Calculate electricity bill
function calculateBill(units) {

    let amount1 = Math.min(units, 100) * rates.slab1;

    let amount2 = Math.min(Math.max(units - 100, 0), 100)
                  * rates.slab2;

    let amount3 = Math.min(Math.max(units - 200, 0), 100)
                  * rates.slab3;

    let amount4 = Math.max(units - 300, 0) * rates.slab4;

    let total = amount1 + amount2 + amount3 + amount4;

    return {
        amount1,
        amount2,
        amount3,
        amount4,
        total
    };
}

// Generate bill when form is submitted
billForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("customerName").value.trim();
    const customerId = document.getElementById("customerId").value.trim();
    const meter = document.getElementById("meterNumber").value.trim();
    const month = document.getElementById("billingMonth").value;
    const address = document.getElementById("address").value.trim();

    const previous = Number(document.getElementById("previousReading").value);
    const current = Number(document.getElementById("currentReading").value);

    // Validate meter readings
    if (current < previous) {
        alert("Current reading cannot be less than previous reading!");
        return;
    }

    const units = current - previous;

    // Calculate bill
    const bill = calculateBill(units);

    // Generate unique bill number for this session
    const billNo = "EB" + Date.now().toString().slice(-8);

    // Format billing month
    const formattedMonth = new Date(month + "-02")
        .toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric"
        });

    // Display customer information
    document.getElementById("billNumber").textContent = billNo;
    document.getElementById("showName").textContent = name;
    document.getElementById("showId").textContent = customerId;
    document.getElementById("showMeter").textContent = meter;
    document.getElementById("showMonth").textContent = formattedMonth;
    document.getElementById("showAddress").textContent = address;

    // Display meter readings
    document.getElementById("showPrevious").textContent = previous;
    document.getElementById("showCurrent").textContent = current;
    document.getElementById("showUnits").textContent = units;

    // Display slab calculations
    document.getElementById("slab1").textContent =
        formatRupees(bill.amount1);

    document.getElementById("slab2").textContent =
        formatRupees(bill.amount2);

    document.getElementById("slab3").textContent =
        formatRupees(bill.amount3);

    document.getElementById("slab4").textContent =
        formatRupees(bill.amount4);

    document.getElementById("totalAmount").textContent =
        formatRupees(bill.total);

    // Show generated bill
    billSection.hidden = false;

    // Save bill data for PDF download
    window.generatedBill = {
        billNo,
        name,
        customerId,
        meter,
        month: formattedMonth,
        address,
        previous,
        current,
        units,
        bill
    };

    // Scroll to bill
    billSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});

// Download bill as PDF
document.getElementById("downloadBtn").addEventListener("click", function() {

    if (!window.generatedBill) {
        alert("Please generate a bill first!");
        return;
    }

    if (!window.jspdf) {
        alert("PDF library could not load. Please check your internet connection.");
        return;
    }

    const data = window.generatedBill;
    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF();

    // PDF heading
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(20);
    pdf.text("ELECTRICITY BILL", 105, 20, { align: "center" });

    pdf.setFontSize(11);
    pdf.setFont("helvetica", "normal");
    pdf.text("DOMESTIC ELECTRICITY BILLING SYSTEM", 105, 28, {
        align: "center"
    });

    pdf.line(15, 34, 195, 34);

    // Bill information
    pdf.setFont("helvetica", "bold");
    pdf.text("Bill Number: " + data.billNo, 15, 44);

    pdf.setFont("helvetica", "normal");
    pdf.text("Billing Month: " + data.month, 15, 52);

    pdf.line(15, 58, 195, 58);

    // Customer details
    pdf.setFont("helvetica", "bold");
    pdf.text("CUSTOMER DETAILS", 15, 68);

    pdf.setFont("helvetica", "normal");
    pdf.text("Customer Name: " + data.name, 15, 78);
    pdf.text("Customer ID: " + data.customerId, 15, 86);
    pdf.text("Meter Number: " + data.meter, 15, 94);

    const addressLines = pdf.splitTextToSize(
        "Address: " + data.address, 170
    );

    pdf.text(addressLines, 15, 102);

    let y = 102 + addressLines.length * 6 + 8;

    // Meter readings
    pdf.setFont("helvetica", "bold");
    pdf.text("METER READING DETAILS", 15, y);

    y += 10;

    pdf.setFont("helvetica", "normal");
    pdf.text("Previous Reading: " + data.previous, 15, y);
    pdf.text("Current Reading: " + data.current, 85, y);
    pdf.text("Units Consumed: " + data.units, 150, y);

    y += 12;

    pdf.line(15, y, 195, y);

    // Slab calculation
    y += 10;

    pdf.setFont("helvetica", "bold");
    pdf.text("BILL CALCULATION", 15, y);

    y += 10;

    pdf.text("Units Slab", 15, y);
    pdf.text("Rate", 90, y);
    pdf.text("Amount", 155, y);

    y += 3;
    pdf.line(15, y, 195, y);
    y += 8;

    const rows = [
        ["0-100 Units", "Rs. 3", data.bill.amount1],
        ["101-200 Units", "Rs. 5", data.bill.amount2],
        ["201-300 Units", "Rs. 7", data.bill.amount3],
        ["Above 300 Units", "Rs. 8", data.bill.amount4]
    ];

    pdf.setFont("helvetica", "normal");

    rows.forEach(function(row) {
        pdf.text(row[0], 15, y);
        pdf.text(row[1], 90, y);
        pdf.text("Rs. " + row[2].toFixed(2), 155, y);
        y += 10;
    });

    pdf.line(15, y, 195, y);
    y += 12;

    // Total amount
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(15);

    pdf.text(
        "TOTAL AMOUNT: Rs. " + data.bill.total.toFixed(2),
        105, y,
        { align: "center" }
    );

    y += 18;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);

    pdf.text(
        "Thank you for using Electricity Bill Generator!",
        105, y,
        { align: "center" }
    );

    pdf.text(
        "This is a computer-generated sample bill.",
        105, y + 8,
        { align: "center" }
    );

    // Download PDF
    pdf.save("Electricity_Bill_" + data.customerId + ".pdf");

});
