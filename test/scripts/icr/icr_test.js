const { PDFNet } = require('@pdftron/pdfnet-node');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const LICENSE_KEY = process.env.APRYSE_SERVER_LICENSE_KEY;
const INPUT_PDF = './resources/icr/input/icr_kor_test2.pdf';

async function ensureModuleAvailable() {
    PDFNet.addResourceSearchPath('./lib/');

    if (!await PDFNet.HandwritingICRModule.isModuleAvailable()) {
        throw new Error(
            'Unable to run Handwriting ICR: module not available. ' +
            'Verify ./lib/ contains the ICR module resources.'
        );
    }
}

async function openInputDoc() {
    const doc = await PDFNet.PDFDoc.createFromFilePath(INPUT_PDF);
    await doc.initSecurityHandler();
    return doc;
}

async function example1DefaultProcessing() {
    console.log('Example 1: default processing on icr_kr_test.pdf');
    const doc = await openInputDoc();

    await PDFNet.HandwritingICRModule.processPDF(doc);
    await doc.save('./test/output/icr/icr_kr_simple.pdf', PDFNet.SDFDoc.SaveOptions.e_linearized);

    const json = await PDFNet.HandwritingICRModule.getICRJsonFromPDF(doc);
    console.log('Example 1 JSON preview:', json.slice(0, 500));
}
async function example1SubsetPages() {
    console.log('Example 2: process a subset of pages (1)');
    const doc = await openInputDoc();
    const options = await PDFNet.HandwritingICRModule.createHandwritingICROptions();

    options.setPages('1');
    await PDFNet.HandwritingICRModule.processPDF(doc, options);
    await doc.save('./test/output/icr/icr_kr_pages_1.pdf', PDFNet.SDFDoc.SaveOptions.e_linearized);
}

async function example2SubsetPages() {
    console.log('Example 2: process a subset of pages (2-3)');
    const doc = await openInputDoc();
    const options = await PDFNet.HandwritingICRModule.createHandwritingICROptions();

    options.setPages('2-3');
    await PDFNet.HandwritingICRModule.processPDF(doc, options);
    await doc.save('./test/output/icr/icr_kr_pages_2_3.pdf', PDFNet.SDFDoc.SaveOptions.e_linearized);
}

async function example3IgnoreZones() {
    console.log('Example 3: process page 2 and ignore a zone');
    const doc = await openInputDoc();
    const options = await PDFNet.HandwritingICRModule.createHandwritingICROptions();
    const ignoreZonesPage2 = await PDFNet.RectCollection.create();

    options.setPages('2');
    // Coordinates are in PDF user space with origin at bottom-left.
    await ignoreZonesPage2.addRect(78, 850.1 - 770, 340, 850.1 - 676);
    options.addIgnoreZonesForPage(ignoreZonesPage2, 2);

    await PDFNet.HandwritingICRModule.processPDF(doc, options);
    await doc.save('./test/output/icr/icr_kr_ignore_zone.pdf', PDFNet.SDFDoc.SaveOptions.e_linearized);
}

async function example4ExtractAndApplyJson() {
    console.log('Example 4: extract JSON, optionally post-process, then apply');
    const doc = await openInputDoc();

    const json = await PDFNet.HandwritingICRModule.getICRJsonFromPDF(doc);
    const jsonPath = path.resolve('./test/output/icr/icr_kr_get.json');
    fs.writeFileSync(jsonPath, json, 'utf8');
    console.log(`Saved JSON to ${jsonPath}`);

    // Post-process JSON here if needed, then apply it back to the PDF.
    await PDFNet.HandwritingICRModule.applyICRJsonToPDF(doc, json);
    await doc.save('./test/output/icr/icr_kr_get_apply.pdf', PDFNet.SDFDoc.SaveOptions.e_linearized);

    console.log('Example 4 JSON preview:', json.slice(0, 500));
}

async function main() {
    await PDFNet.initialize(LICENSE_KEY);
    await ensureModuleAvailable();

    await example1SubsetPages();

    // await example1DefaultProcessing();
    // await example2SubsetPages();
    // await example3IgnoreZones();
    // await example4ExtractAndApplyJson();

    console.log('Done. Korean ICR processing completed.');
}

PDFNet.runWithCleanup(main, LICENSE_KEY)
    .then(() => PDFNet.shutdown())
    .catch((err) => {
        console.error('ICR run failed:', err);
        PDFNet.shutdown();
    });