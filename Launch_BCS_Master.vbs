Set WshShell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
appDir = fso.GetParentFolderName(WScript.ScriptFullName)
WshShell.CurrentDirectory = appDir
pyExe = "C:\Users\shaid\AppData\Local\Programs\Python\Python312\pythonw.exe"
If Not fso.FileExists(pyExe) Then pyExe = "pythonw.exe"
WshShell.Run """" & pyExe & """ """ & appDir & "\launcher.py""", 0, False
