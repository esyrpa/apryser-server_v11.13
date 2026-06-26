require('dotenv').config();

console.log("Hello World from Node.js!");

// You may need to set up NODE_PATH environment variable to make this work
const { PDFNet } = require('@pdftron/pdfnet-node'); 

const main = async () => {
  const doc = await PDFNet.PDFDoc.create();
  const page = await doc.pageCreate();
  doc.pagePushBack(page);
  doc.save('output.pdf', PDFNet.SDFDoc.SaveOptions.e_linearized);
};

// Add your own license key as the second parameter, e.g. in place of 'YOUR_LICENSE_KEY'
PDFNet.runWithCleanup(main, process.env.APRYSE_SERVER_LICENSE_KEY)
  .catch((error)=> {
    console.log('Error: ' + JSON.stringify(error));
  })
  .then(()=> {
    PDFNet.shutdown();
  });