--[[
	BURACO NEGRO CLICKER - Interface
	Tipo: LocalScript
	Onde colocar: StarterPlayer > StarterPlayerScripts  (nome sugerido: ClientUI)

	Cria toda a tela sozinho: contador, botão de clique, ovos, inventário,
	animação de abrir ovo, rebirth, auto clique, loja e anúncios de pets raros.
]]

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")
local MarketplaceService = game:GetService("MarketplaceService")

local player = Players.LocalPlayer
local Config = require(ReplicatedStorage:WaitForChild("Config"))
local Remotes = ReplicatedStorage:WaitForChild("Remotes")

local ClickEvent = Remotes:WaitForChild("Click")
local DataUpdate = Remotes:WaitForChild("DataUpdate")
local Announce = Remotes:WaitForChild("Announce")
local GetDataFn = Remotes:WaitForChild("GetData")
local HatchFn = Remotes:WaitForChild("Hatch")
local ToggleEquipFn = Remotes:WaitForChild("ToggleEquip")
local DeletePetFn = Remotes:WaitForChild("DeletePet")
local EquipBestFn = Remotes:WaitForChild("EquipBest")
local RebirthFn = Remotes:WaitForChild("Rebirth")

local state = {
	Mass = 0,
	ClickValue = Config.ClickBase,
	Rebirths = 0,
	RebirthCost = Config.GetRebirthCost(0),
	Pets = {},
	Passes = {},
	Hatched = 0,
}

-- ===== CORES / FONTES =====
local COLORS = {
	Panel = Color3.fromRGB(28, 16, 56),
	PanelLight = Color3.fromRGB(48, 28, 92),
	Accent = Color3.fromRGB(170, 80, 255),
	Pink = Color3.fromRGB(255, 80, 170),
	Green = Color3.fromRGB(60, 220, 120),
	Red = Color3.fromRGB(230, 60, 80),
	Text = Color3.fromRGB(255, 255, 255),
	SubText = Color3.fromRGB(200, 180, 255),
}
local FONT = Enum.Font.FredokaOne

-- ===== AJUDANTES DE UI =====
local function new(className, props)
	local inst = Instance.new(className)
	local parent = props.Parent
	props.Parent = nil
	for key, value in pairs(props) do
		inst[key] = value
	end
	inst.Parent = parent
	return inst
end

local function corner(parent, radius)
	return new("UICorner", { CornerRadius = radius or UDim.new(0, 12), Parent = parent })
end

local function stroke(parent, color, thickness)
	return new("UIStroke", {
		Color = color,
		Thickness = thickness or 2,
		ApplyStrokeMode = Enum.ApplyStrokeMode.Border,
		Parent = parent,
	})
end

local function label(parent, props)
	props.Parent = parent
	props.BackgroundTransparency = props.BackgroundTransparency or 1
	props.Font = props.Font or FONT
	props.TextColor3 = props.TextColor3 or COLORS.Text
	props.TextScaled = props.TextScaled ~= false
	return new("TextLabel", props)
end

local function button(parent, props)
	props.Parent = parent
	props.Font = props.Font or FONT
	props.TextColor3 = props.TextColor3 or COLORS.Text
	props.TextScaled = props.TextScaled ~= false
	props.AutoButtonColor = true
	local btn = new("TextButton", props)
	corner(btn)
	new("UITextSizeConstraint", { MaxTextSize = 24, Parent = btn })
	return btn
end

local function pop(guiObject)
	local scale = guiObject:FindFirstChild("PopScale") or new("UIScale", { Name = "PopScale", Parent = guiObject })
	scale.Scale = 1.12
	TweenService:Create(scale, TweenInfo.new(0.15, Enum.EasingStyle.Back), { Scale = 1 }):Play()
end

-- Textos arco-íris (atualizados todo frame)
local rainbowLabels = {}
local function makeRainbow(textObject)
	table.insert(rainbowLabels, textObject)
end

-- ===== TELA =====
local gui = new("ScreenGui", {
	Name = "BuracoNegroUI",
	ResetOnSpawn = false,
	ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
	Parent = player:WaitForChild("PlayerGui"),
})

-- Root com escala automática para caber em celular
local root = new("Frame", { Name = "Root", BackgroundTransparency = 1, Parent = gui })
local rootScale = new("UIScale", { Parent = root })
local function updateScale()
	local camera = workspace.CurrentCamera
	local viewport = camera and camera.ViewportSize or Vector2.new(1280, 720)
	local scale = math.clamp(math.min(viewport.X / 1280, viewport.Y / 720), 0.5, 1)
	rootScale.Scale = scale
	root.Size = UDim2.fromScale(1 / scale, 1 / scale)
end
updateScale()
if workspace.CurrentCamera then
	workspace.CurrentCamera:GetPropertyChangedSignal("ViewportSize"):Connect(updateScale)
end

-- ===== MENSAGENS RÁPIDAS =====
local toastLabel = label(root, {
	Size = UDim2.fromOffset(600, 40),
	Position = UDim2.new(0.5, 0, 1, -110),
	AnchorPoint = Vector2.new(0.5, 1),
	Text = "",
	TextStrokeTransparency = 0,
	Visible = false,
	ZIndex = 50,
})
local toastId = 0
local function toast(text, color)
	toastId += 1
	local myId = toastId
	toastLabel.Text = text
	toastLabel.TextColor3 = color or COLORS.Text
	toastLabel.TextTransparency = 0
	toastLabel.TextStrokeTransparency = 0
	toastLabel.Visible = true
	pop(toastLabel)
	task.delay(2, function()
		if toastId == myId then
			toastLabel.Visible = false
		end
	end)
end

-- ===== BARRA DE CIMA (contador) =====
local topBar = new("Frame", {
	Size = UDim2.fromOffset(560, 84),
	Position = UDim2.new(0.5, 0, 0, 10),
	AnchorPoint = Vector2.new(0.5, 0),
	BackgroundColor3 = COLORS.Panel,
	BackgroundTransparency = 0.15,
	Parent = root,
})
corner(topBar, UDim.new(0, 18))
stroke(topBar, COLORS.Accent, 3)

local massLabel = label(topBar, {
	Size = UDim2.new(1, -20, 0, 48),
	Position = UDim2.fromOffset(10, 4),
	Text = "🌌 0 " .. Config.CurrencyName,
	TextStrokeTransparency = 0.5,
})
local subLabel = label(topBar, {
	Size = UDim2.new(1, -20, 0, 26),
	Position = UDim2.fromOffset(10, 52),
	Text = "",
	TextColor3 = COLORS.SubText,
})

-- ===== BANNER DE ANÚNCIO (pets 1 em 10.000) =====
local banner = label(root, {
	Size = UDim2.fromOffset(900, 56),
	Position = UDim2.new(0.5, 0, 0, 104),
	AnchorPoint = Vector2.new(0.5, 0),
	Text = "",
	TextStrokeTransparency = 0,
	Visible = false,
	ZIndex = 40,
})
makeRainbow(banner)

-- ===== BOTÃO GIGANTE DE CLIQUE =====
local clickButton = new("TextButton", {
	Name = "Clicar",
	Size = UDim2.fromOffset(240, 240),
	Position = UDim2.new(0, 40, 0.5, 0),
	AnchorPoint = Vector2.new(0, 0.5),
	BackgroundColor3 = Color3.new(0, 0, 0),
	Text = "CLIQUE!",
	TextColor3 = COLORS.Text,
	TextScaled = true,
	Font = FONT,
	AutoButtonColor = false,
	Parent = root,
})
corner(clickButton, UDim.new(0.5, 0))
new("UITextSizeConstraint", { MaxTextSize = 48, Parent = clickButton })
local clickStroke = stroke(clickButton, Color3.new(1, 1, 1), 10)
local clickGradient = new("UIGradient", {
	Color = ColorSequence.new({
		ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 170, 60)),
		ColorSequenceKeypoint.new(0.5, Color3.fromRGB(255, 60, 170)),
		ColorSequenceKeypoint.new(1, Color3.fromRGB(130, 50, 255)),
	}),
	Parent = clickStroke,
})
local innerRing = new("Frame", {
	Size = UDim2.fromScale(0.7, 0.7),
	Position = UDim2.fromScale(0.5, 0.5),
	AnchorPoint = Vector2.new(0.5, 0.5),
	BackgroundTransparency = 1,
	ZIndex = 0,
	Parent = clickButton,
})
corner(innerRing, UDim.new(0.5, 0))
stroke(innerRing, Color3.fromRGB(120, 40, 220), 3)

local clicksThisSecond, clickWindow = 0, 0

local function spawnPopup()
	local absPos = clickButton.AbsolutePosition / rootScale.Scale
	local absSize = clickButton.AbsoluteSize / rootScale.Scale
	local x = absPos.X + absSize.X * (0.2 + math.random() * 0.6)
	local y = absPos.Y + absSize.Y * (0.2 + math.random() * 0.4)
	local popup = label(root, {
		Size = UDim2.fromOffset(200, 40),
		Position = UDim2.fromOffset(x, y),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Text = "+" .. Config.FormatNumber(state.ClickValue),
		TextColor3 = Color3.fromHSV(0.75 + math.random() * 0.2, 0.6, 1),
		TextStrokeTransparency = 0,
		ZIndex = 30,
	})
	local tween = TweenService:Create(popup, TweenInfo.new(0.8, Enum.EasingStyle.Quad), {
		Position = UDim2.fromOffset(x + math.random(-40, 40), y - 120),
		TextTransparency = 1,
		TextStrokeTransparency = 1,
	})
	tween:Play()
	tween.Completed:Connect(function()
		popup:Destroy()
	end)
end

local function doClick(fromAuto)
	local now = os.clock()
	if now - clickWindow >= 1 then
		clickWindow = now
		clicksThisSecond = 0
	end
	if clicksThisSecond >= Config.MaxClicksPerSecond then
		return
	end
	clicksThisSecond += 1
	ClickEvent:FireServer()
	spawnPopup()
	if not fromAuto then
		pop(clickButton)
	end
end

clickButton.Activated:Connect(function()
	doClick(false)
end)

-- ===== PAINEL DE OVOS =====
local eggPanel = new("Frame", {
	Size = UDim2.fromOffset(360, 460),
	Position = UDim2.new(1, -20, 0.5, 0),
	AnchorPoint = Vector2.new(1, 0.5),
	BackgroundColor3 = COLORS.Panel,
	BackgroundTransparency = 0.1,
	Parent = root,
})
corner(eggPanel, UDim.new(0, 18))
stroke(eggPanel, COLORS.Accent, 3)
label(eggPanel, {
	Size = UDim2.new(1, -20, 0, 36),
	Position = UDim2.fromOffset(10, 6),
	Text = "🥚 OVOS CÓSMICOS",
})

local variantParts = {}
for _, v in ipairs(Config.Variants) do
	table.insert(variantParts, v.Icon .. " " .. v.Name .. " " .. Config.ChanceText(v.Chance) .. " (x" .. v.Mult .. ")")
end
label(eggPanel, {
	Size = UDim2.new(1, -20, 0, 54),
	Position = UDim2.fromOffset(10, 42),
	Text = table.concat(variantParts, "\n"),
	TextColor3 = Color3.fromRGB(255, 220, 120),
	TextWrapped = true,
})

local eggList = new("ScrollingFrame", {
	Size = UDim2.new(1, -16, 1, -108),
	Position = UDim2.fromOffset(8, 100),
	BackgroundTransparency = 1,
	BorderSizePixel = 0,
	ScrollBarThickness = 6,
	CanvasSize = UDim2.new(),
	AutomaticCanvasSize = Enum.AutomaticSize.Y,
	Parent = eggPanel,
})
new("UIListLayout", { Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder, Parent = eggList })

local hatching = false
local showHatch -- definido mais abaixo

local function tryHatch(egg, amount)
	if hatching then
		return
	end
	hatching = true
	local ok, result = pcall(function()
		return HatchFn:InvokeServer(egg.Id, amount)
	end)
	if ok and type(result) == "table" and result.ok then
		showHatch(egg, result.pets)
	else
		local msg = (ok and type(result) == "table" and result.msg) or "Erro ao abrir o ovo."
		toast(msg, COLORS.Red)
	end
	hatching = false
end

for index, egg in ipairs(Config.Eggs) do
	local card = new("Frame", {
		Size = UDim2.new(1, -8, 0, 170),
		BackgroundColor3 = COLORS.PanelLight,
		LayoutOrder = index,
		Parent = eggList,
	})
	corner(card)
	stroke(card, egg.Color, 2)

	label(card, {
		Size = UDim2.new(1, -16, 0, 28),
		Position = UDim2.fromOffset(8, 4),
		Text = egg.Name .. "  •  " .. Config.FormatNumber(egg.Price) .. " " .. Config.CurrencyName,
		TextXAlignment = Enum.TextXAlignment.Left,
	})

	local total = 0
	for _, pet in ipairs(egg.Pets) do
		total += pet.Weight
	end
	local lines = {}
	for _, pet in ipairs(egg.Pets) do
		local name = pet.Secret and "❓ ??? SECRETO" or pet.Name
		table.insert(lines, name .. " (x" .. Config.FormatNumber(pet.Mult) .. ") — " .. Config.ChanceText(pet.Weight / total))
	end
	label(card, {
		Size = UDim2.new(1, -16, 0, 84),
		Position = UDim2.fromOffset(8, 34),
		Text = table.concat(lines, "\n"),
		TextColor3 = COLORS.SubText,
		TextXAlignment = Enum.TextXAlignment.Left,
		TextYAlignment = Enum.TextYAlignment.Top,
	})

	local buy1 = button(card, {
		Size = UDim2.new(0.5, -12, 0, 38),
		Position = UDim2.new(0, 8, 1, -44),
		BackgroundColor3 = COLORS.Accent,
		Text = "Abrir 1x",
	})
	local buy3 = button(card, {
		Size = UDim2.new(0.5, -12, 0, 38),
		Position = UDim2.new(0.5, 4, 1, -44),
		BackgroundColor3 = COLORS.Pink,
		Text = "Abrir 3x",
	})
	buy1.Activated:Connect(function()
		tryHatch(egg, 1)
	end)
	buy3.Activated:Connect(function()
		tryHatch(egg, 3)
	end)
end

-- ===== JANELA DE ABRIR OVO =====
local hatchFrame = new("Frame", {
	Size = UDim2.fromOffset(640, 260),
	Position = UDim2.fromScale(0.5, 0.5),
	AnchorPoint = Vector2.new(0.5, 0.5),
	BackgroundColor3 = COLORS.Panel,
	Visible = false,
	ZIndex = 20,
	Parent = root,
})
corner(hatchFrame, UDim.new(0, 20))
local hatchStroke = stroke(hatchFrame, COLORS.Accent, 4)
local hatchTitle = label(hatchFrame, {
	Size = UDim2.new(1, -20, 0, 40),
	Position = UDim2.fromOffset(10, 8),
	Text = "",
	ZIndex = 21,
})
local slotHolder = new("Frame", {
	Size = UDim2.new(1, -20, 1, -64),
	Position = UDim2.fromOffset(10, 54),
	BackgroundTransparency = 1,
	ZIndex = 21,
	Parent = hatchFrame,
})
new("UIListLayout", {
	FillDirection = Enum.FillDirection.Horizontal,
	HorizontalAlignment = Enum.HorizontalAlignment.Center,
	Padding = UDim.new(0, 10),
	Parent = slotHolder,
})

local function shakeScreen(strength, duration)
	local camera = workspace.CurrentCamera
	if not camera then
		return
	end
	local start = os.clock()
	local connection
	connection = RunService.RenderStepped:Connect(function()
		local t = os.clock() - start
		if t > duration then
			connection:Disconnect()
			return
		end
		local s = strength * (1 - t / duration)
		camera.CFrame = camera.CFrame * CFrame.new(math.random(-100, 100) / 100 * s, math.random(-100, 100) / 100 * s, 0)
	end)
end

showHatch = function(egg, pets)
	for _, child in ipairs(slotHolder:GetChildren()) do
		if child:IsA("Frame") then
			child:Destroy()
		end
	end
	hatchFrame.Visible = true
	hatchTitle.Text = "Abrindo " .. egg.Name .. "..."
	hatchTitle.TextColor3 = COLORS.Text
	hatchStroke.Color = COLORS.Accent
	pop(hatchFrame)

	local slots = {}
	for _ in ipairs(pets) do
		local slot = new("Frame", {
			Size = UDim2.fromOffset(190, 180),
			BackgroundColor3 = COLORS.PanelLight,
			ZIndex = 22,
			Parent = slotHolder,
		})
		corner(slot)
		local slotStroke = stroke(slot, egg.Color, 3)
		local nameLabel = label(slot, {
			Size = UDim2.new(1, -12, 0, 60),
			Position = UDim2.fromOffset(6, 20),
			Text = "?",
			ZIndex = 23,
			TextWrapped = true,
		})
		local variantLabel = label(slot, {
			Size = UDim2.new(1, -12, 0, 36),
			Position = UDim2.fromOffset(6, 86),
			Text = "",
			ZIndex = 23,
		})
		local multLabel = label(slot, {
			Size = UDim2.new(1, -12, 0, 30),
			Position = UDim2.fromOffset(6, 128),
			Text = "",
			TextColor3 = COLORS.Green,
			ZIndex = 23,
		})
		table.insert(slots, { Frame = slot, Stroke = slotStroke, Name = nameLabel, Variant = variantLabel, Mult = multLabel })
	end

	-- "Roleta" passando os nomes
	local startTime = os.clock()
	while os.clock() - startTime < 1.3 do
		for _, slot in ipairs(slots) do
			local randomPet = egg.Pets[math.random(1, #egg.Pets)]
			slot.Name.Text = randomPet.Secret and "???" or randomPet.Name
			slot.Name.TextColor3 = randomPet.Color
		end
		task.wait(0.06)
	end

	local bestRarity = 0 -- 0 normal, 1 dourado, 2 arco-íris, 3 matéria escura / secreto
	for i, pet in ipairs(pets) do
		local slot = slots[i]
		local info = Config.GetPet(pet.Egg, pet.Name)
		local variant = Config.GetVariant(pet.Variant)
		local color = Config.GetPetColor(pet)

		slot.Name.Text = (info.Secret and "⭐ " or "") .. pet.Name
		slot.Name.TextColor3 = info.Secret and Color3.fromRGB(255, 230, 80) or info.Color
		slot.Stroke.Color = color
		if variant.Id ~= "Normal" then
			slot.Variant.Text = variant.Icon .. " " .. string.upper(variant.Name)
			slot.Variant.TextColor3 = variant.Color
			if variant.Rainbow then
				makeRainbow(slot.Variant)
			end
		elseif info.Secret then
			slot.Variant.Text = "🔒 SECRETO!"
			slot.Variant.TextColor3 = Color3.fromRGB(255, 230, 80)
		end
		slot.Mult.Text = "+x" .. Config.FormatNumber(Config.GetPetMultiplier(pet)) .. " por clique"
		pop(slot.Frame)

		local rarity = 0
		if variant.Id == "Golden" then
			rarity = 1
		elseif variant.Id == "Rainbow" then
			rarity = 2
		end
		if variant.Id == "DarkMatter" or info.Secret then
			rarity = 3
		end
		bestRarity = math.max(bestRarity, rarity)
	end

	if bestRarity == 3 then
		hatchTitle.Text = "🚨 1 EM 10.000!!! LENDÁRIO!!! 🚨"
		hatchTitle.TextColor3 = Color3.fromRGB(255, 230, 80)
		shakeScreen(1.5, 1.5)
	elseif bestRarity == 2 then
		hatchTitle.Text = "🌈 ARCO-ÍRIS!! 🌈"
		shakeScreen(0.6, 0.8)
	elseif bestRarity == 1 then
		hatchTitle.Text = "✨ DOURADO! ✨"
		hatchTitle.TextColor3 = Color3.fromRGB(255, 200, 40)
	else
		hatchTitle.Text = "Você ganhou:"
	end

	task.wait(bestRarity >= 2 and 3.5 or 2)
	hatchFrame.Visible = false
end

-- ===== INVENTÁRIO DE PETS =====
local inventory = new("Frame", {
	Size = UDim2.fromOffset(620, 440),
	Position = UDim2.fromScale(0.5, 0.5),
	AnchorPoint = Vector2.new(0.5, 0.5),
	BackgroundColor3 = COLORS.Panel,
	Visible = false,
	ZIndex = 10,
	Parent = root,
})
corner(inventory, UDim.new(0, 20))
stroke(inventory, COLORS.Accent, 4)
local inventoryTitle = label(inventory, {
	Size = UDim2.new(1, -80, 0, 40),
	Position = UDim2.fromOffset(16, 8),
	Text = "🐾 Seus Pets",
	TextXAlignment = Enum.TextXAlignment.Left,
	ZIndex = 11,
})
local closeInventory = button(inventory, {
	Size = UDim2.fromOffset(44, 44),
	Position = UDim2.new(1, -54, 0, 8),
	BackgroundColor3 = COLORS.Red,
	Text = "X",
	ZIndex = 11,
})
closeInventory.Activated:Connect(function()
	inventory.Visible = false
end)
label(inventory, {
	Size = UDim2.new(1, -32, 0, 22),
	Position = UDim2.fromOffset(16, 50),
	Text = "Clique num pet para equipar/desequipar. 🗑️ = deletar (clique 2x).",
	TextColor3 = COLORS.SubText,
	TextXAlignment = Enum.TextXAlignment.Left,
	ZIndex = 11,
})
local petGrid = new("ScrollingFrame", {
	Size = UDim2.new(1, -24, 1, -86),
	Position = UDim2.fromOffset(12, 78),
	BackgroundTransparency = 1,
	BorderSizePixel = 0,
	ScrollBarThickness = 6,
	CanvasSize = UDim2.new(),
	AutomaticCanvasSize = Enum.AutomaticSize.Y,
	ZIndex = 11,
	Parent = inventory,
})
new("UIGridLayout", {
	CellSize = UDim2.fromOffset(136, 140),
	CellPadding = UDim2.fromOffset(8, 8),
	SortOrder = Enum.SortOrder.LayoutOrder,
	Parent = petGrid,
})

local function refreshInventory()
	for _, child in ipairs(petGrid:GetChildren()) do
		if child:IsA("GuiObject") then
			child:Destroy()
		end
	end

	local equippedCount = 0
	local sorted = table.clone(state.Pets)
	for _, pet in ipairs(sorted) do
		if pet.Equipped then
			equippedCount += 1
		end
	end
	table.sort(sorted, function(a, b)
		if a.Equipped ~= b.Equipped then
			return a.Equipped
		end
		return Config.GetPetMultiplier(a) > Config.GetPetMultiplier(b)
	end)

	inventoryTitle.Text = string.format(
		"🐾 Pets (%d/%d)  •  Equipados %d/%d",
		#state.Pets,
		Config.MaxInventory,
		equippedCount,
		Config.MaxEquipped
	)

	for order, pet in ipairs(sorted) do
		local variant = Config.GetVariant(pet.Variant)
		local color = Config.GetPetColor(pet)
		local card = button(petGrid, {
			BackgroundColor3 = pet.Equipped and Color3.fromRGB(40, 90, 60) or COLORS.PanelLight,
			Text = "",
			LayoutOrder = order,
			ZIndex = 12,
		})
		stroke(card, color, pet.Equipped and 4 or 2)

		local nameLabel = label(card, {
			Size = UDim2.new(1, -10, 0, 44),
			Position = UDim2.fromOffset(5, 24),
			Text = pet.Name,
			TextColor3 = color,
			TextStrokeTransparency = 0.4,
			TextWrapped = true,
			ZIndex = 13,
		})
		local variantText = variant.Id ~= "Normal" and (variant.Icon .. " " .. variant.Name) or "Normal"
		local variantLabel = label(card, {
			Size = UDim2.new(1, -10, 0, 22),
			Position = UDim2.fromOffset(5, 70),
			Text = variantText,
			TextColor3 = variant.Id ~= "Normal" and variant.Color or COLORS.SubText,
			ZIndex = 13,
		})
		if variant.Rainbow then
			makeRainbow(nameLabel)
			makeRainbow(variantLabel)
		end
		label(card, {
			Size = UDim2.new(1, -10, 0, 22),
			Position = UDim2.fromOffset(5, 94),
			Text = "x" .. Config.FormatNumber(Config.GetPetMultiplier(pet)),
			TextColor3 = COLORS.Green,
			ZIndex = 13,
		})
		if pet.Equipped then
			label(card, {
				Size = UDim2.new(1, -10, 0, 18),
				Position = UDim2.fromOffset(5, 118),
				Text = "✅ EQUIPADO",
				TextColor3 = COLORS.Green,
				ZIndex = 13,
			})
		end

		local deleteButton = button(card, {
			Size = UDim2.fromOffset(28, 22),
			Position = UDim2.new(1, -32, 0, 4),
			BackgroundColor3 = COLORS.Red,
			Text = "🗑️",
			ZIndex = 14,
		})
		local armed = false
		deleteButton.Activated:Connect(function()
			if not armed then
				armed = true
				deleteButton.Size = UDim2.fromOffset(80, 22)
				deleteButton.Position = UDim2.new(1, -84, 0, 4)
				deleteButton.Text = "Certeza?"
				task.delay(2, function()
					if armed and deleteButton.Parent then
						armed = false
						deleteButton.Size = UDim2.fromOffset(28, 22)
						deleteButton.Position = UDim2.new(1, -32, 0, 4)
						deleteButton.Text = "🗑️"
					end
				end)
				return
			end
			armed = false
			local ok, success, msg = pcall(function()
				return DeletePetFn:InvokeServer(pet.Id)
			end)
			if not ok or not success then
				toast(msg or "Não deu para deletar.", COLORS.Red)
			end
		end)

		card.Activated:Connect(function()
			local ok, success, msg = pcall(function()
				return ToggleEquipFn:InvokeServer(pet.Id)
			end)
			if not ok or not success then
				toast(msg or "Erro.", COLORS.Red)
			end
		end)
	end
end

-- ===== LOJA (GAMEPASSES) =====
local shop = new("Frame", {
	Size = UDim2.fromOffset(420, 300),
	Position = UDim2.fromScale(0.5, 0.5),
	AnchorPoint = Vector2.new(0.5, 0.5),
	BackgroundColor3 = COLORS.Panel,
	Visible = false,
	ZIndex = 10,
	Parent = root,
})
corner(shop, UDim.new(0, 20))
stroke(shop, Color3.fromRGB(255, 200, 40), 4)
label(shop, {
	Size = UDim2.new(1, -80, 0, 40),
	Position = UDim2.fromOffset(16, 8),
	Text = "🛒 Loja Cósmica",
	TextXAlignment = Enum.TextXAlignment.Left,
	ZIndex = 11,
})
local closeShop = button(shop, {
	Size = UDim2.fromOffset(44, 44),
	Position = UDim2.new(1, -54, 0, 8),
	BackgroundColor3 = COLORS.Red,
	Text = "X",
	ZIndex = 11,
})
closeShop.Activated:Connect(function()
	shop.Visible = false
end)

local shopItems = {
	{ Key = "DoubleMass", Text = "💰 2x Massa para sempre" },
	{ Key = "SuperLuck", Text = "🍀 Super Sorte (2x variantes raras)" },
	{ Key = "AutoClicker", Text = "⚡ Auto Clicker" },
}
local shopButtons = {}
for i, item in ipairs(shopItems) do
	local itemButton = button(shop, {
		Size = UDim2.new(1, -32, 0, 56),
		Position = UDim2.fromOffset(16, 56 + (i - 1) * 76),
		BackgroundColor3 = COLORS.PanelLight,
		Text = item.Text,
		ZIndex = 11,
	})
	shopButtons[item.Key] = itemButton
	itemButton.Activated:Connect(function()
		if state.Passes[item.Key] then
			toast("Você já tem esse!", COLORS.Green)
			return
		end
		local passId = Config.Gamepasses[item.Key]
		if not passId or passId == 0 then
			toast("Gamepass ainda não configurado (coloque o ID no Config).", COLORS.Red)
			return
		end
		MarketplaceService:PromptGamePassPurchase(player, passId)
	end)
end

local function refreshShop()
	for key, shopButton in pairs(shopButtons) do
		local owned = state.Passes[key]
		shopButton.BackgroundColor3 = owned and Color3.fromRGB(40, 110, 70) or COLORS.PanelLight
		for _, item in ipairs(shopItems) do
			if item.Key == key then
				shopButton.Text = item.Text .. (owned and "  ✅" or "")
			end
		end
	end
end

-- ===== BARRA DE BAIXO =====
local bottomBar = new("Frame", {
	Size = UDim2.fromOffset(820, 60),
	Position = UDim2.new(0.5, 0, 1, -16),
	AnchorPoint = Vector2.new(0.5, 1),
	BackgroundTransparency = 1,
	Parent = root,
})
new("UIListLayout", {
	FillDirection = Enum.FillDirection.Horizontal,
	HorizontalAlignment = Enum.HorizontalAlignment.Center,
	Padding = UDim.new(0, 10),
	Parent = bottomBar,
})

local petsButton = button(bottomBar, {
	Size = UDim2.fromOffset(130, 56),
	BackgroundColor3 = COLORS.Accent,
	Text = "🐾 Pets",
})
local equipBestButton = button(bottomBar, {
	Size = UDim2.fromOffset(170, 56),
	BackgroundColor3 = Color3.fromRGB(60, 140, 255),
	Text = "⭐ Equipar Melhores",
})
local rebirthButton = button(bottomBar, {
	Size = UDim2.fromOffset(200, 56),
	BackgroundColor3 = COLORS.Pink,
	Text = "🔁 Rebirth",
})
local autoButton = button(bottomBar, {
	Size = UDim2.fromOffset(150, 56),
	BackgroundColor3 = Color3.fromRGB(90, 90, 110),
	Text = "⚡ Auto: OFF",
})
local shopButton = button(bottomBar, {
	Size = UDim2.fromOffset(120, 56),
	BackgroundColor3 = Color3.fromRGB(230, 170, 30),
	Text = "🛒 Loja",
})

petsButton.Activated:Connect(function()
	inventory.Visible = not inventory.Visible
	shop.Visible = false
	if inventory.Visible then
		refreshInventory()
		pop(inventory)
	end
end)

shopButton.Activated:Connect(function()
	shop.Visible = not shop.Visible
	inventory.Visible = false
	if shop.Visible then
		refreshShop()
		pop(shop)
	end
end)

equipBestButton.Activated:Connect(function()
	local ok, success, msg = pcall(function()
		return EquipBestFn:InvokeServer()
	end)
	if ok and success then
		toast("⭐ Melhores pets equipados!", COLORS.Green)
	else
		toast(msg or "Erro.", COLORS.Red)
	end
end)

local rebirthArmed = false
rebirthButton.Activated:Connect(function()
	if not rebirthArmed then
		rebirthArmed = true
		toast("Clique de novo para confirmar o Rebirth (sua Massa vai zerar!)", Color3.fromRGB(255, 200, 40))
		task.delay(3, function()
			rebirthArmed = false
		end)
		return
	end
	rebirthArmed = false
	local ok, success, msg = pcall(function()
		return RebirthFn:InvokeServer()
	end)
	if ok and success then
		toast("🔁 REBIRTH! Agora você ganha mais Massa!", COLORS.Green)
		shakeScreen(0.8, 0.6)
	else
		toast(msg or "Erro.", COLORS.Red)
	end
end)

local autoOn = false
autoButton.Activated:Connect(function()
	if not state.Passes.AutoClicker then
		toast("Compre o Auto Clicker na 🛒 Loja!", COLORS.Red)
		return
	end
	autoOn = not autoOn
	autoButton.Text = autoOn and "⚡ Auto: ON" or "⚡ Auto: OFF"
	autoButton.BackgroundColor3 = autoOn and COLORS.Green or Color3.fromRGB(90, 90, 110)
end)

task.spawn(function()
	while true do
		task.wait(Config.AutoClickInterval)
		if autoOn and state.Passes.AutoClicker then
			doClick(true)
		end
	end
end)

-- ===== ATUALIZAR TELA COM DADOS DO SERVIDOR =====
local function refreshStats()
	massLabel.Text = "🌌 " .. Config.FormatNumber(state.Mass) .. " " .. Config.CurrencyName
	local rebirthBonus = 1 + state.Rebirths * Config.Rebirth.BonusPerRebirth
	subLabel.Text = string.format(
		"+%s por clique  •  🔁 %d rebirths (x%s)",
		Config.FormatNumber(state.ClickValue),
		state.Rebirths,
		Config.FormatNumber(rebirthBonus)
	)
	rebirthButton.Text = "🔁 Rebirth (" .. Config.FormatNumber(state.RebirthCost) .. ")"
end

local function applyUpdate(snapshot)
	if type(snapshot) ~= "table" then
		return
	end
	for key, value in pairs(snapshot) do
		state[key] = value
	end
	refreshStats()
	if snapshot.Pets then
		if inventory.Visible then
			refreshInventory()
		end
		refreshShop()
	end
end

DataUpdate.OnClientEvent:Connect(applyUpdate)

task.spawn(function()
	local snapshot = nil
	repeat
		local ok, result = pcall(function()
			return GetDataFn:InvokeServer()
		end)
		snapshot = ok and result or nil
		if not snapshot then
			task.wait(1)
		end
	until snapshot
	applyUpdate(snapshot)
end)

-- ===== ANÚNCIO PARA O SERVIDOR TODO =====
local bannerId = 0
Announce.OnClientEvent:Connect(function(playerName, pet, isSecret)
	local variant = Config.GetVariant(pet.Variant)
	local parts = {}
	if variant and variant.Id ~= "Normal" then
		table.insert(parts, string.upper(variant.Name))
	end
	if isSecret then
		table.insert(parts, "SECRETO")
	end
	bannerId += 1
	local myId = bannerId
	banner.Text = "🚨 " .. playerName .. " tirou " .. pet.Name .. " [" .. table.concat(parts, " + ") .. "] — 1 em 10.000!!! 🚨"
	banner.Visible = true
	pop(banner)
	task.delay(6, function()
		if bannerId == myId then
			banner.Visible = false
		end
	end)
end)

-- ===== ANIMAÇÕES TODO FRAME =====
local blackHole = workspace:WaitForChild("BuracoNegro", 15)
local debrisList = {}
local center = Vector3.new(0, 45, -90)
if blackHole then
	center = blackHole:GetAttribute("Center") or center
	for _, part in ipairs(blackHole:GetChildren()) do
		if part.Name == "Detrito" then
			table.insert(debrisList, part)
		end
	end
end

RunService.RenderStepped:Connect(function()
	local t = os.clock()

	-- gira a borda do botão de clique
	clickGradient.Rotation = (t * 120) % 360

	-- textos arco-íris
	local rainbowColor = Color3.fromHSV((t * 0.4) % 1, 1, 1)
	for i = #rainbowLabels, 1, -1 do
		local textObject = rainbowLabels[i]
		if textObject.Parent then
			textObject.TextColor3 = rainbowColor
		else
			table.remove(rainbowLabels, i)
		end
	end

	-- detritos orbitando o buraco negro
	for _, part in ipairs(debrisList) do
		local angle = part:GetAttribute("Angle") + t * part:GetAttribute("Speed")
		local radius = part:GetAttribute("Radius")
		local height = part:GetAttribute("Height")
		part.CFrame = CFrame.new(center + Vector3.new(math.cos(angle) * radius, height, math.sin(angle) * radius))
	end
end)
