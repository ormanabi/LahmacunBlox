using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Win32;

namespace LahmacunInstaller;

internal static class Program
{
    [STAThread]
    private static void Main(string[] args)
    {
        bool silent = args.Any(a => string.Equals(a, "--silent", StringComparison.OrdinalIgnoreCase));
        if (silent)
        {
            InstallerEngine.PerformInstall(null, launchAfter: false);
            return;
        }

        ApplicationConfiguration.Initialize();
        Application.Run(new InstallerForm());
    }
}

internal static class InstallerEngine
{
    public static string InstallDir => Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "LahmacunBlox"
    );

    public static void PerformInstall(Action<int, string>? onProgress, bool launchAfter)
    {
        Directory.CreateDirectory(InstallDir);
        onProgress?.Invoke(15, "LahmacunBlox.exe kopyalanıyor...");

        string gameExe = Path.Combine(InstallDir, "LahmacunBlox.exe");
        string studioExe = Path.Combine(InstallDir, "LahmacunStudio.exe");

        // Close running instances gracefully before updating binaries
        foreach (var procName in new[] { "LahmacunBlox", "LahmacunStudio", "LahmacunBloxStudio" })
        {
            foreach (var p in Process.GetProcessesByName(procName))
            {
                try { p.Kill(); p.WaitForExit(1500); } catch { }
            }
        }

        ExtractResource("payload/LahmacunBlox.exe", gameExe);
        onProgress?.Invoke(50, "LahmacunStudio.exe (PC Studio IDE) kuruluyor...");
        ExtractResource("payload/LahmacunStudio.exe", studioExe);

        onProgress?.Invoke(75, "Tarayıcı başlatma protokolleri (lahmacunblox://) kaydediliyor...");
        RegisterProtocol("lahmacunblox", "URL:LahmacunBlox Protocol", gameExe, "");
        RegisterProtocol("lahmacunstudio", "URL:LahmacunStudio Protocol", studioExe, "--studio ");
        RegisterUninstallEntry(gameExe);

        onProgress?.Invoke(90, "Masaüstü ve Başlat Menüsü kısayolları oluşturuluyor...");
        CreateShortcuts(gameExe, studioExe);

        onProgress?.Invoke(100, "Kurulum tamamlandı! LahmacunBlox başlatılıyor...");

        if (launchAfter && File.Exists(gameExe))
        {
            Process.Start(new ProcessStartInfo
            {
                FileName = gameExe,
                WorkingDirectory = InstallDir,
                UseShellExecute = true
            });
        }
    }

    private static void ExtractResource(string logicalName, string destPath)
    {
        using var stream = Assembly.GetExecutingAssembly().GetManifestResourceStream(logicalName)
            ?? throw new InvalidOperationException($"Paket kaynağı bulunamadı: {logicalName}");
        using var fs = new FileStream(destPath, FileMode.Create, FileAccess.Write, FileShare.None);
        stream.CopyTo(fs);
    }

    private static void RegisterProtocol(string scheme, string desc, string exePath, string extraArg)
    {
        using var key = Registry.CurrentUser.CreateSubKey($@"Software\Classes\{scheme}");
        if (key == null) return;
        key.SetValue("", desc);
        key.SetValue("URL Protocol", "");
        using var iconKey = key.CreateSubKey("DefaultIcon");
        iconKey?.SetValue("", $"\"{exePath}\",0");
        using var cmdKey = key.CreateSubKey(@"shell\open\command");
        cmdKey?.SetValue("", $"\"{exePath}\" {extraArg}\"%1\"");
    }

    private static void RegisterUninstallEntry(string gameExe)
    {
        using var key = Registry.CurrentUser.CreateSubKey(@"Software\Microsoft\Windows\CurrentVersion\Uninstall\LahmacunBlox");
        if (key == null) return;
        key.SetValue("DisplayName", "LahmacunBlox & LahmacunStudio");
        key.SetValue("DisplayIcon", gameExe);
        key.SetValue("Publisher", "LahmacunBlox");
        key.SetValue("DisplayVersion", "8.0.0");
        key.SetValue("InstallLocation", InstallDir);
        key.SetValue("NoModify", 1, RegistryValueKind.DWord);
        key.SetValue("NoRepair", 1, RegistryValueKind.DWord);
        key.SetValue("UninstallString", $"cmd.exe /c rmdir /s /q \"{InstallDir}\"");
    }

    private static void CreateShortcuts(string gameExe, string studioExe)
    {
        try
        {
            string desktop = Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
            string startMenu = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), "LahmacunBlox");
            Directory.CreateDirectory(startMenu);

            Type? shellType = Type.GetTypeFromProgID("WScript.Shell");
            if (shellType == null) return;
            dynamic shell = Activator.CreateInstance(shellType)!;

            void MakeLnk(string lnkPath, string target, string desc)
            {
                dynamic sc = shell.CreateShortcut(lnkPath);
                sc.TargetPath = target;
                sc.WorkingDirectory = InstallDir;
                sc.Description = desc;
                sc.IconLocation = $"{target},0";
                sc.Save();
            }

            MakeLnk(Path.Combine(desktop, "LahmacunBlox.lnk"), gameExe, "LahmacunBlox 3D Çevrimiçi Oyun Platformu");
            MakeLnk(Path.Combine(desktop, "LahmacunStudio.lnk"), studioExe, "LahmacunStudio 3D Oyun Geliştirme Stüdyosu");
            MakeLnk(Path.Combine(startMenu, "LahmacunBlox.lnk"), gameExe, "LahmacunBlox");
            MakeLnk(Path.Combine(startMenu, "LahmacunStudio.lnk"), studioExe, "LahmacunStudio");
        }
        catch { }
    }
}

public sealed class InstallerForm : Form
{
    [DllImport("dwmapi.dll")]
    private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int attrValue, int attrSize);

    private readonly Label _statusLbl;
    private readonly Panel _barFill;

    public InstallerForm()
    {
        AutoScaleMode = AutoScaleMode.Dpi;
        Text = "LahmacunBlox Kurulum Sihirbazı";
        Size = new Size(460, 260);
        FormBorderStyle = FormBorderStyle.FixedDialog;
        MaximizeBox = false;
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Color.FromArgb(17, 19, 25);
        ForeColor = Color.White;

        try
        {
            using var icoStream = Assembly.GetExecutingAssembly().GetManifestResourceStream("payload/game.ico");
            if (icoStream != null) Icon = new Icon(icoStream);
        }
        catch { }

        var titleLbl = new Label
        {
            Text = "LahmacunBlox & LahmacunStudio Kuruluyor",
            Font = new Font("Segoe UI", 13.5f, FontStyle.Bold),
            ForeColor = Color.White,
            AutoSize = false,
            TextAlign = ContentAlignment.MiddleCenter,
            Dock = DockStyle.Top,
            Height = 68
        };

        _statusLbl = new Label
        {
            Text = "Kurulum hazırlanıyor...",
            Font = new Font("Segoe UI", 9.5f, FontStyle.Regular),
            ForeColor = Color.FromArgb(165, 180, 203),
            AutoSize = false,
            TextAlign = ContentAlignment.MiddleCenter,
            Dock = DockStyle.Top,
            Height = 34
        };

        var barTrack = new Panel
        {
            Width = 370,
            Height = 16,
            Left = 38,
            Top = 122,
            BackColor = Color.FromArgb(32, 38, 52)
        };
        _barFill = new Panel
        {
            Width = 10,
            Height = 16,
            Left = 0,
            Top = 0,
            BackColor = Color.FromArgb(0, 176, 111)
        };
        barTrack.Controls.Add(_barFill);

        var subLbl = new Label
        {
            Text = "Masaüstü kısayolları ve tarayıcıdan tek tıkla başlatma ayarlanıyor.",
            Font = new Font("Segoe UI", 8.5f, FontStyle.Regular),
            ForeColor = Color.FromArgb(110, 125, 148),
            AutoSize = false,
            TextAlign = ContentAlignment.MiddleCenter,
            Width = 420,
            Height = 30,
            Left = 12,
            Top = 156
        };

        Controls.Add(barTrack);
        Controls.Add(subLbl);
        Controls.Add(_statusLbl);
        Controls.Add(titleLbl);

        Shown += async (_, _) =>
        {
            try { int dark = 1; DwmSetWindowAttribute(Handle, 20, ref dark, sizeof(int)); } catch { }
            await RunInstallAsync();
        };
    }

    private async Task RunInstallAsync()
    {
        try
        {
            await Task.Run(() =>
            {
                InstallerEngine.PerformInstall((pct, msg) =>
                {
                    if (IsHandleCreated)
                    {
                        BeginInvoke(() =>
                        {
                            _statusLbl.Text = msg;
                            _barFill.Width = (int)Math.Round(3.7 * Math.Clamp(pct, 2, 100));
                        });
                    }
                }, launchAfter: true);
            });
            await Task.Delay(650);
            Close();
        }
        catch (Exception ex)
        {
            MessageBox.Show("Kurulum sırasında hata oluştu:\n" + ex.Message, "LahmacunBlox Kurulum", MessageBoxButtons.OK, MessageBoxIcon.Error);
            Close();
        }
    }
}
