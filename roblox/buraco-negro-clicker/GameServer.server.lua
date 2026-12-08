--[[
	BURACO NEGRO CLICKER - Servidor
	Tipo: Script (normal, NÃO LocalScript)
	Onde colocar: ServerScriptService  (nome sugerido: GameServer)

	Cuida de: dados salvos, cliques, ovos, pets, rebirth, gamepasses
	e cria o buraco negro gigante no mapa.
]]

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local DataStoreService = game:GetService("DataStoreService")
local MarketplaceService = game:GetService("MarketplaceService")

local Config = require(ReplicatedStorage:WaitForChild("Config"))

local DATA_KEY_PREFIX = "Player_"
local AUTOSAVE_SECONDS = 60

local store = nil
do
	local ok, result = pcall(function()
		return DataStoreService:GetDataStore("BuracoNegroClicker_v1")
	end)
	if ok then
		store = result
	else
		warn("[BuracoNegro] DataStore indisponível, o progresso não será salvo:", result)
	end
end

-- ===== REMOTES =====
local remotes = Instance.new("Folder")
remotes.Name = "Remotes"
remotes.Parent = ReplicatedStorage

local function makeRemote(className, name)
	local remote = Instance.new(className)
	remote.Name = name
	remote.Parent = remotes
	return remote
end

local ClickEvent = makeRemote("RemoteEvent", "Click")
local DataUpdate = makeRemote("RemoteEvent", "DataUpdate")
local Announce = makeRemote("RemoteEvent", "Announce")
local GetDataFn = makeRemote("RemoteFunction", "GetData")
local HatchFn = makeRemote("RemoteFunction", "Hatch")
local ToggleEquipFn = makeRemote("RemoteFunction", "ToggleEquip")
local DeletePetFn = makeRemote("RemoteFunction", "DeletePet")
local EquipBestFn = makeRemote("RemoteFunction", "EquipBest")
local RebirthFn = makeRemote("RemoteFunction", "Rebirth")

-- ===== DADOS =====
local sessions = {} -- [player] = { Data, CanSave, Passes, ClickCount, WindowStart, LastHatch }
local rng = Random.new()

local function defaultData()
	return {
		Mass = 0,
		TotalMass = 0,
		Rebirths = 0,
		Pets = {},
		NextPetId = 1,
		Hatched = 0,
	}
end

local function loadData(player)
	local data = nil
	local canSave = store ~= nil
	if store then
		local ok, result = pcall(function()
			return store:GetAsync(DATA_KEY_PREFIX .. player.UserId)
		end)
		if ok then
			if type(result) == "table" then
				data = result
			end
		else
			-- Se falhou ao carregar, NÃO salva por cima (evita apagar o progresso)
			canSave = false
			warn("[BuracoNegro] Erro ao carregar dados de", player.Name, result)
		end
	end

	data = data or defaultData()
	for key, value in pairs(defaultData()) do
		if data[key] == nil then
			data[key] = value
		end
	end

	-- Remove pets que não existem mais no Config
	local valid = {}
	for _, pet in ipairs(data.Pets) do
		if Config.GetPet(pet.Egg, pet.Name) and Config.GetVariant(pet.Variant) then
			table.insert(valid, pet)
		end
	end
	data.Pets = valid

	return data, canSave
end

local function saveData(player)
	local session = sessions[player]
	if not session or not session.CanSave or not store then
		return
	end
	local ok, err = pcall(function()
		store:SetAsync(DATA_KEY_PREFIX .. player.UserId, session.Data)
	end)
	if not ok then
		warn("[BuracoNegro] Erro ao salvar dados de", player.Name, err)
	end
end

-- ===== CÁLCULOS =====
local function getPetBonus(data)
	local total = 0
	for _, pet in ipairs(data.Pets) do
		if pet.Equipped then
			total += Config.GetPetMultiplier(pet)
		end
	end
	return total
end

local function getClickValue(session)
	local data = session.Data
	local value = Config.ClickBase
		* (1 + getPetBonus(data))
		* (1 + data.Rebirths * Config.Rebirth.BonusPerRebirth)
	if session.Passes.DoubleMass then
		value *= 2
	end
	return value
end

local function countEquipped(data)
	local count = 0
	for _, pet in ipairs(data.Pets) do
		if pet.Equipped then
			count += 1
		end
	end
	return count
end

local function findPet(data, petId)
	for index, pet in ipairs(data.Pets) do
		if pet.Id == petId then
			return pet, index
		end
	end
	return nil, nil
end

-- ===== ENVIO PRO CLIENTE =====
local function buildSnapshot(session, full)
	local data = session.Data
	local snapshot = {
		Mass = data.Mass,
		ClickValue = getClickValue(session),
	}
	if full then
		snapshot.Rebirths = data.Rebirths
		snapshot.RebirthCost = Config.GetRebirthCost(data.Rebirths)
		snapshot.Pets = data.Pets
		snapshot.Passes = session.Passes
		snapshot.Hatched = data.Hatched
	end
	return snapshot
end

local function pushUpdate(player, full)
	local session = sessions[player]
	if not session then
		return
	end
	local leaderstats = player:FindFirstChild("leaderstats")
	if leaderstats then
		local massValue = leaderstats:FindFirstChild(Config.CurrencyName)
		local rebirthValue = leaderstats:FindFirstChild("Rebirths")
		if massValue then
			massValue.Value = Config.FormatNumber(session.Data.Mass)
		end
		if rebirthValue then
			rebirthValue.Value = session.Data.Rebirths
		end
	end
	DataUpdate:FireClient(player, buildSnapshot(session, full))
end

GetDataFn.OnServerInvoke = function(player)
	local session = sessions[player]
	if not session then
		return nil
	end
	return buildSnapshot(session, true)
end

-- ===== PETS SEGUINDO O JOGADOR =====
local petFolder = Instance.new("Folder")
petFolder.Name = "PetsDosJogadores"
petFolder.Parent = workspace

local rainbowParts = {}

local function getSlotOffset(index, total)
	local angle = (index - (total + 1) / 2) * 0.7
	return Vector3.new(math.sin(angle) * 5, 1.5, math.cos(angle) * 5)
end

local function refreshPetModels(player)
	local old = petFolder:FindFirstChild(player.Name)
	if old then
		old:Destroy()
	end

	local session = sessions[player]
	local character = player.Character
	if not session or not character then
		return
	end
	local root = character:FindFirstChild("HumanoidRootPart")
	if not root then
		return
	end
	for _, child in ipairs(root:GetChildren()) do
		if child.Name == "PetSlot" then
			child:Destroy()
		end
	end

	local folder = Instance.new("Folder")
	folder.Name = player.Name
	folder.Parent = petFolder

	local equipped = {}
	for _, pet in ipairs(session.Data.Pets) do
		if pet.Equipped then
			table.insert(equipped, pet)
		end
	end

	for index, pet in ipairs(equipped) do
		local info = Config.GetPet(pet.Egg, pet.Name)
		local variant = Config.GetVariant(pet.Variant)
		local offset = getSlotOffset(index, #equipped)

		local part = Instance.new("Part")
		part.Name = pet.Name
		part.Shape = Enum.PartType.Ball
		part.Size = Vector3.one * (info.Secret and 2.6 or 1.6)
		part.Material = Enum.Material.Neon
		part.Color = Config.GetPetColor(pet)
		part.CanCollide = false
		part.CanQuery = false
		part.CanTouch = false
		part.Massless = true
		part.CFrame = root.CFrame * CFrame.new(offset)

		local petAttachment = Instance.new("Attachment")
		petAttachment.Parent = part

		local slot = Instance.new("Attachment")
		slot.Name = "PetSlot"
		slot.Position = offset
		slot.Parent = root

		local alignPosition = Instance.new("AlignPosition")
		alignPosition.Attachment0 = petAttachment
		alignPosition.Attachment1 = slot
		alignPosition.MaxForce = 1e7
		alignPosition.Responsiveness = 25
		alignPosition.Parent = part

		local alignOrientation = Instance.new("AlignOrientation")
		alignOrientation.Attachment0 = petAttachment
		alignOrientation.Attachment1 = slot
		alignOrientation.MaxTorque = 1e7
		alignOrientation.Responsiveness = 25
		alignOrientation.Parent = part

		local billboard = Instance.new("BillboardGui")
		billboard.Size = UDim2.fromOffset(180, 36)
		billboard.StudsOffset = Vector3.new(0, part.Size.Y / 2 + 1, 0)
		billboard.MaxDistance = 80
		billboard.Parent = part

		local label = Instance.new("TextLabel")
		label.Size = UDim2.fromScale(1, 1)
		label.BackgroundTransparency = 1
		label.Text = Config.PetDisplayName(pet)
		label.TextColor3 = part.Color
		label.TextStrokeTransparency = 0
		label.TextScaled = true
		label.Font = Enum.Font.FredokaOne
		label.Parent = billboard

		if variant.Id == "Golden" then
			local sparkles = Instance.new("Sparkles")
			sparkles.SparkleColor = variant.Color
			sparkles.Parent = part
		elseif variant.Rainbow then
			table.insert(rainbowParts, { Part = part, Label = label })
		elseif variant.Id == "DarkMatter" then
			local particles = Instance.new("ParticleEmitter")
			particles.Color = ColorSequence.new(Color3.fromRGB(170, 0, 255), Color3.fromRGB(0, 0, 0))
			particles.LightEmission = 1
			particles.Rate = 30
			particles.Lifetime = NumberRange.new(0.6, 1.2)
			particles.Speed = NumberRange.new(1, 3)
			particles.Size = NumberSequence.new(0.6, 0)
			particles.Parent = part
		end

		if info.Secret or variant.Id == "DarkMatter" then
			local light = Instance.new("PointLight")
			light.Color = variant.Id == "DarkMatter" and variant.Color or Color3.fromRGB(255, 255, 255)
			light.Brightness = 3
			light.Range = 14
			light.Parent = part
		end

		part.Parent = folder
		pcall(function()
			part:SetNetworkOwner(player)
		end)
	end
end

-- Faz os pets arco-íris trocarem de cor
task.spawn(function()
	while true do
		local color = Color3.fromHSV((os.clock() * 0.3) % 1, 1, 1)
		for i = #rainbowParts, 1, -1 do
			local entry = rainbowParts[i]
			if entry.Part.Parent then
				entry.Part.Color = color
				entry.Label.TextColor3 = color
			else
				table.remove(rainbowParts, i)
			end
		end
		task.wait(0.1)
	end
end)

-- ===== CLIQUE =====
local function registerClick(player)
	local session = sessions[player]
	if not session then
		return
	end
	local now = os.clock()
	if now - session.WindowStart >= 1 then
		session.WindowStart = now
		session.ClickCount = 0
	end
	if session.ClickCount >= Config.MaxClicksPerSecond then
		return
	end
	session.ClickCount += 1

	local gain = getClickValue(session)
	session.Data.Mass += gain
	session.Data.TotalMass += gain
	pushUpdate(player, false)
end

ClickEvent.OnServerEvent:Connect(registerClick)

-- ===== OVOS =====
local function rollPet(egg)
	local total = 0
	for _, pet in ipairs(egg.Pets) do
		total += pet.Weight
	end
	local roll = rng:NextNumber() * total
	for _, pet in ipairs(egg.Pets) do
		roll -= pet.Weight
		if roll <= 0 then
			return pet
		end
	end
	return egg.Pets[#egg.Pets]
end

local function rollVariant(luck)
	local roll = rng:NextNumber()
	for _, variant in ipairs(Config.Variants) do
		if roll < variant.Chance * luck then
			return variant
		end
	end
	return Config.NormalVariant
end

HatchFn.OnServerInvoke = function(player, eggId, amount)
	local session = sessions[player]
	if not session then
		return { ok = false, msg = "Carregando seus dados..." }
	end
	local egg = Config.GetEgg(eggId)
	if not egg then
		return { ok = false, msg = "Ovo inválido." }
	end
	amount = (amount == 3) and 3 or 1

	local now = os.clock()
	if now - session.LastHatch < 0.5 then
		return { ok = false, msg = "Calma aí!" }
	end

	local data = session.Data
	local cost = egg.Price * amount
	if data.Mass < cost then
		return { ok = false, msg = "Massa insuficiente! Precisa de " .. Config.FormatNumber(cost) }
	end
	if #data.Pets + amount > Config.MaxInventory then
		return { ok = false, msg = "Inventário cheio! Delete alguns pets." }
	end

	session.LastHatch = now
	data.Mass -= cost

	local luck = session.Passes.SuperLuck and 2 or 1
	local results = {}
	for _ = 1, amount do
		local petInfo = rollPet(egg)
		local variant = rollVariant(luck)
		local pet = {
			Id = data.NextPetId,
			Name = petInfo.Name,
			Egg = egg.Id,
			Variant = variant.Id,
			Equipped = countEquipped(data) < Config.MaxEquipped,
		}
		data.NextPetId += 1
		data.Hatched += 1
		table.insert(data.Pets, pet)
		table.insert(results, pet)

		if petInfo.Secret or variant.Announce then
			Announce:FireAllClients(player.DisplayName, pet, petInfo.Secret == true)
		end
	end

	refreshPetModels(player)
	pushUpdate(player, true)
	return { ok = true, pets = results }
end

-- ===== PETS: EQUIPAR / DELETAR =====
ToggleEquipFn.OnServerInvoke = function(player, petId)
	local session = sessions[player]
	if not session then
		return false, "Carregando..."
	end
	local pet = findPet(session.Data, petId)
	if not pet then
		return false, "Pet não encontrado."
	end
	if pet.Equipped then
		pet.Equipped = false
	else
		if countEquipped(session.Data) >= Config.MaxEquipped then
			return false, "Máximo de " .. Config.MaxEquipped .. " pets equipados!"
		end
		pet.Equipped = true
	end
	refreshPetModels(player)
	pushUpdate(player, true)
	return true
end

DeletePetFn.OnServerInvoke = function(player, petId)
	local session = sessions[player]
	if not session then
		return false, "Carregando..."
	end
	local pet, index = findPet(session.Data, petId)
	if not pet then
		return false, "Pet não encontrado."
	end
	table.remove(session.Data.Pets, index)
	if pet.Equipped then
		refreshPetModels(player)
	end
	pushUpdate(player, true)
	return true
end

EquipBestFn.OnServerInvoke = function(player)
	local session = sessions[player]
	if not session then
		return false, "Carregando..."
	end
	local pets = session.Data.Pets
	local sorted = table.clone(pets)
	table.sort(sorted, function(a, b)
		return Config.GetPetMultiplier(a) > Config.GetPetMultiplier(b)
	end)
	for _, pet in ipairs(pets) do
		pet.Equipped = false
	end
	for i = 1, math.min(Config.MaxEquipped, #sorted) do
		sorted[i].Equipped = true
	end
	refreshPetModels(player)
	pushUpdate(player, true)
	return true
end

-- ===== REBIRTH =====
RebirthFn.OnServerInvoke = function(player)
	local session = sessions[player]
	if not session then
		return false, "Carregando..."
	end
	local data = session.Data
	local cost = Config.GetRebirthCost(data.Rebirths)
	if data.Mass < cost then
		return false, "Precisa de " .. Config.FormatNumber(cost) .. " de Massa para o rebirth!"
	end
	data.Mass = 0
	data.Rebirths += 1
	pushUpdate(player, true)
	return true
end

-- ===== GAMEPASSES =====
local function checkPasses(player, session)
	for key, passId in pairs(Config.Gamepasses) do
		if passId == 0 then
			session.Passes[key] = (key == "AutoClicker")
		else
			local ok, owns = pcall(function()
				return MarketplaceService:UserOwnsGamePassAsync(player.UserId, passId)
			end)
			session.Passes[key] = ok and owns == true
		end
	end
end

MarketplaceService.PromptGamePassPurchaseFinished:Connect(function(player, passId, purchased)
	if not purchased then
		return
	end
	local session = sessions[player]
	if not session then
		return
	end
	for key, id in pairs(Config.Gamepasses) do
		if id == passId then
			session.Passes[key] = true
		end
	end
	pushUpdate(player, true)
end)

-- ===== ENTRADA / SAÍDA =====
local function onPlayerAdded(player)
	local leaderstats = Instance.new("Folder")
	leaderstats.Name = "leaderstats"
	leaderstats.Parent = player

	local massValue = Instance.new("StringValue")
	massValue.Name = Config.CurrencyName
	massValue.Value = "0"
	massValue.Parent = leaderstats

	local rebirthValue = Instance.new("IntValue")
	rebirthValue.Name = "Rebirths"
	rebirthValue.Parent = leaderstats

	local data, canSave = loadData(player)
	if not player.Parent then
		return -- saiu enquanto carregava
	end

	local session = {
		Data = data,
		CanSave = canSave,
		Passes = {},
		ClickCount = 0,
		WindowStart = 0,
		LastHatch = 0,
	}
	sessions[player] = session
	checkPasses(player, session)

	player.CharacterAdded:Connect(function(character)
		character:WaitForChild("HumanoidRootPart", 10)
		refreshPetModels(player)
	end)
	if player.Character then
		refreshPetModels(player)
	end

	pushUpdate(player, true)
end

Players.PlayerAdded:Connect(onPlayerAdded)
for _, player in ipairs(Players:GetPlayers()) do
	task.spawn(onPlayerAdded, player)
end

Players.PlayerRemoving:Connect(function(player)
	saveData(player)
	sessions[player] = nil
	local folder = petFolder:FindFirstChild(player.Name)
	if folder then
		folder:Destroy()
	end
end)

game:BindToClose(function()
	for _, player in ipairs(Players:GetPlayers()) do
		saveData(player)
	end
end)

task.spawn(function()
	while true do
		task.wait(AUTOSAVE_SECONDS)
		for _, player in ipairs(Players:GetPlayers()) do
			task.spawn(saveData, player)
		end
	end
end)

-- ===== O BURACO NEGRO GIGANTE =====
local function makePart(props)
	local part = Instance.new("Part")
	part.Anchored = true
	part.CanCollide = false
	part.CastShadow = false
	for key, value in pairs(props) do
		part[key] = value
	end
	return part
end

local function buildBlackHole()
	local center = CFrame.new(0, 45, -90)
	local model = Instance.new("Model")
	model.Name = "BuracoNegro"
	model:SetAttribute("Center", center.Position)

	local core = makePart({
		Name = "Nucleo",
		Shape = Enum.PartType.Ball,
		Size = Vector3.one * 28,
		Color = Color3.new(0, 0, 0),
		Material = Enum.Material.SmoothPlastic,
		CFrame = center,
		Parent = model,
	})

	makePart({
		Name = "Brilho",
		Shape = Enum.PartType.Ball,
		Size = Vector3.one * 33,
		Color = Color3.fromRGB(140, 40, 255),
		Material = Enum.Material.Neon,
		Transparency = 0.75,
		CFrame = center,
		Parent = model,
	})

	-- Disco de acreção (discos achatados levemente inclinados)
	local diskColors = {
		Color3.fromRGB(255, 170, 60),
		Color3.fromRGB(255, 80, 140),
		Color3.fromRGB(150, 60, 255),
	}
	for i, color in ipairs(diskColors) do
		local diameter = 50 + i * 14
		makePart({
			Name = "Disco" .. i,
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(0.4, diameter, diameter),
			Color = color,
			Material = Enum.Material.Neon,
			Transparency = 0.35 + i * 0.15,
			CFrame = center * CFrame.Angles(math.rad(12), 0, math.rad(90)),
			Parent = model,
		})
	end

	-- Detritos orbitando (quem anima é o cliente, pra ficar liso)
	for i = 1, 16 do
		local debris = makePart({
			Name = "Detrito",
			Shape = Enum.PartType.Ball,
			Size = Vector3.one * rng:NextNumber(1, 3),
			Color = Color3.fromHSV(rng:NextNumber(0.7, 0.95), 0.8, 1),
			Material = Enum.Material.Neon,
			CFrame = center,
			Parent = model,
		})
		debris:SetAttribute("Radius", rng:NextNumber(32, 55))
		debris:SetAttribute("Speed", rng:NextNumber(0.3, 0.9))
		debris:SetAttribute("Height", rng:NextNumber(-4, 4))
		debris:SetAttribute("Angle", i / 16 * math.pi * 2)
	end

	local light = Instance.new("PointLight")
	light.Color = Color3.fromRGB(160, 60, 255)
	light.Brightness = 4
	light.Range = 60
	light.Parent = core

	local sign = Instance.new("BillboardGui")
	sign.Size = UDim2.fromOffset(500, 80)
	sign.StudsOffset = Vector3.new(0, 26, 0)
	sign.Adornee = core
	sign.Parent = core
	local signText = Instance.new("TextLabel")
	signText.Size = UDim2.fromScale(1, 1)
	signText.BackgroundTransparency = 1
	signText.Text = "🕳️ CLIQUE NO BURACO NEGRO! 🕳️"
	signText.TextColor3 = Color3.fromRGB(220, 170, 255)
	signText.TextStrokeTransparency = 0
	signText.TextScaled = true
	signText.Font = Enum.Font.FredokaOne
	signText.Parent = sign

	-- Clicar no buraco negro do mapa também dá Massa
	local clickDetector = Instance.new("ClickDetector")
	clickDetector.MaxActivationDistance = 250
	clickDetector.Parent = model
	clickDetector.MouseClick:Connect(registerClick)

	model.PrimaryPart = core
	model.Parent = workspace
end

buildBlackHole()
