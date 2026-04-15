const {app, BrowserWindow, ipcMain} = require('electron');
const url = require('url');
const path = require ('path');

// makes browser window
function createMainWindow() {
    const mainWindow = new BrowserWindow({
        title: 'sanpo focus',
        width: 400,
        height: 430,
        resizable: false, // prevents the window from being resized
        frame : false, // removes the frame for a cleaner look
        backgroundColor: '#3E3E3E', // sets a light background color
        titleBarStyleand: 'hidden', // removes the title bar for a cleaner look
        webPreferences: {
            preload: path.join(__dirname, "preload.js"), // Path to preload script
            contextIsolation: true,   // Keeps context isolated for security
            nodeIntegration: false,   // Disables Node.js in the renderer (security best practice)
        },
});
const startUrl = url.format({
    pathname: path.join(__dirname, '../build/index.html'), // connect to the react app
    protocol: 'file:',
    slashes: true,
});

mainWindow.setMenuBarVisibility(false); // hides the menu bar for a cleaner look

mainWindow.removeMenu();

mainWindow.setResizable(false); // prevents the window from being resized

mainWindow.setMaximizable(false);

mainWindow.setWindowButtonVisibility (false); // hides the window buttons for a cleaner look (macOS only)

mainWindow.loadURL(startUrl); // load app in electron window}
    // listen for 'close-app' event
    ipcMain.on('close-app', () => {
        app.quit();
    });
}

app.whenReady().then(createMainWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// Reopens the window if the app is activated and no windows are open (macOS behavior)
app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow();
    }
});

