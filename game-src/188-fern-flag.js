// Fern preview entry is handled after account verification in 188-fernfalls.
// Clear the old device shortcut so a preview URL cannot activate edge labs.
try{localStorage.removeItem('qc-fern');}catch(e){}
