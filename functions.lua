local function SendNotification(data)
    SendNUIMessage({
        action = "notify",
        data = data
    })
end

function Notify(text, ntype, ntime, id, style)
    local data = {
        ntext = text or "",
        ntype = ntype or "info",
        ntime = ntime or 2500,
        id = id,
        style = style
    }
    SendNotification(data)
end
exports('Notify', Notify)

RegisterNetEvent('rel-notify:notify', function(data)
    SendNotification(data)
end)

function OpenNotificationSettings()
    SendNUIMessage({
        action = "openSettings"
    })
    SetNuiFocus(true, true)
end

exports('OpenNotificationSettings', OpenNotificationSettings)

function CloseNotificationSettings()
    SendNUIMessage({
        action = "closeSettings"
    })
    SetNuiFocus(false, false)
end
exports('CloseNotificationSettings', CloseNotificationSettings)

RegisterNUICallback('closeSettings', function(data, cb)
    SetNuiFocus(false, false)
    cb('ok')
end)

RegisterCommand("notifysettings", function()
    OpenNotificationSettings()
end, false)

RegisterCommand("testnotify", function()
    Notify("Success notification test", "success", 3000)
    Notify("Error notification test", "error", 3000)
    Notify("Info notification test", "info", 3000)
end, false)






